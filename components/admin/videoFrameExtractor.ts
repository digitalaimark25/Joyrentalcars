import { uploadToVercelBlob } from "./uploadHelper";

export interface SpinProcessProgress {
  stage: "extracting" | "compressing" | "uploading";
  current: number;
  total: number;
}

const DEFAULT_FRAME_COUNT = 36;
const DEFAULT_MAX_WIDTH = 1080;
const DEFAULT_WEBP_QUALITY = 0.82;

function waitForEvent(
  target: EventTarget,
  eventName: string,
  timeoutMs = 8000
): Promise<void> {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        target.removeEventListener(eventName, onEvent);
        target.removeEventListener("error", onError);
        resolve();
      }
    }, timeoutMs);

    const onEvent = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        target.removeEventListener(eventName, onEvent);
        target.removeEventListener("error", onError);
        resolve();
      }
    };

    const onError = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        target.removeEventListener(eventName, onEvent);
        target.removeEventListener("error", onError);
        reject(new Error("Could not decode the selected video file."));
      }
    };

    target.addEventListener(eventName, onEvent, { once: true });
    target.addEventListener("error", onError, { once: true });
  });
}

function waitForDecodedFrame(video: HTMLVideoElement): Promise<void> {
  return new Promise((resolve) => {
    const finish = () => {
      // Wait 2 animation frames so GPU video texture is guaranteed ready
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    };

    if (video.readyState >= 2) {
      finish();
      return;
    }

    const onCanPlay = () => {
      video.removeEventListener("loadeddata", onCanPlay);
      video.removeEventListener("canplay", onCanPlay);
      finish();
    };
    video.addEventListener("loadeddata", onCanPlay, { once: true });
    video.addEventListener("canplay", onCanPlay, { once: true });
    window.setTimeout(() => {
      video.removeEventListener("loadeddata", onCanPlay);
      video.removeEventListener("canplay", onCanPlay);
      finish();
    }, 1500);
  });
}

function isCanvasBlank(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): boolean {
  // Sample a 12x12 grid across the canvas to detect undecoded black/blank frames
  const sampleW = Math.min(width, 64);
  const sampleH = Math.min(height, 64);
  const startX = Math.max(0, Math.floor((width - sampleW) / 2));
  const startY = Math.max(0, Math.floor((height - sampleH) / 2));
  const data = ctx.getImageData(startX, startY, sampleW, sampleH).data;
  let maxChannel = 0;
  for (let i = 0; i < data.length; i += 16) {
    const m = Math.max(data[i], data[i + 1], data[i + 2]);
    if (m > maxChannel) maxChannel = m;
    if (maxChannel > 10) return false;
  }
  return maxChannel <= 10;
}

function canvasToWebpBlob(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<{ blob: Blob; ext: string }> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob && blob.size > 0) {
          resolve({ blob, ext: blob.type === "image/webp" ? "webp" : "jpg" });
          return;
        }
        canvas.toBlob(
          (jpgBlob) => {
            if (jpgBlob && jpgBlob.size > 0) {
              resolve({ blob: jpgBlob, ext: "jpg" });
            } else {
              reject(new Error("Failed to encode frame from canvas."));
            }
          },
          "image/jpeg",
          quality
        );
      },
      "image/webp",
      quality
    );
  });
}

function computeTargetDimensions(
  sourceWidth: number,
  sourceHeight: number,
  maxWidth: number
): { width: number; height: number } {
  const safeW = Math.max(1, sourceWidth);
  const safeH = Math.max(1, sourceHeight);
  if (safeW <= maxWidth) {
    return { width: safeW, height: safeH };
  }
  const scale = maxWidth / safeW;
  return {
    width: Math.round(safeW * scale),
    height: Math.max(1, Math.round(safeH * scale)),
  };
}

/**
 * Extracts `frameCount` evenly spaced frames from a walk-around video in-browser.
 * Mounts a hidden <video> in the DOM and primes the mobile/desktop hardware decoder
 * so iOS Safari and Android Chrome never emit blank/black frames.
 */
export async function extractFramesFromVideo(
  videoFile: File,
  onProgress?: (progress: SpinProcessProgress) => void,
  frameCount = DEFAULT_FRAME_COUNT,
  maxWidth = DEFAULT_MAX_WIDTH,
  quality = DEFAULT_WEBP_QUALITY
): Promise<File[]> {
  const objectUrl = URL.createObjectURL(videoFile);
  const video = document.createElement("video");
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
  video.preload = "auto";

  // Mount invisibly in DOM so iOS Safari & mobile Chrome activate the video decoder
  video.style.position = "fixed";
  video.style.top = "-9999px";
  video.style.left = "-9999px";
  video.style.width = "16px";
  video.style.height = "16px";
  video.style.opacity = "0.001";
  video.style.pointerEvents = "none";
  document.body.appendChild(video);

  video.src = objectUrl;
  video.load();

  try {
    await waitForEvent(video, "loadedmetadata", 12000);
    if (video.readyState < 2) {
      await waitForEvent(video, "loadeddata", 12000);
    }

    // Prime hardware decoder with a brief muted play/pause cycle (essential on iOS/Android)
    try {
      await video.play();
      await new Promise((r) => window.setTimeout(r, 120));
      video.pause();
    } catch {
      // Autoplay prime may be skipped on some browsers; seeking still works
    }

    const duration = video.duration;
    if (!Number.isFinite(duration) || duration <= 0) {
      throw new Error("Video has an invalid or unreadable duration.");
    }

    if (!video.videoWidth || !video.videoHeight) {
      throw new Error(
        "Your browser cannot decode this video codec (e.g. iPhone HEVC/H.265). Please convert it to standard MP4 (H.264) or upload Batch 360° Photos instead."
      );
    }

    const { width, height } = computeTargetDimensions(
      video.videoWidth,
      video.videoHeight,
      maxWidth
    );

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", {
      alpha: false,
      willReadFrequently: true,
    });
    if (!ctx) {
      throw new Error("Canvas 2D context unavailable in this browser.");
    }

    const safeStart = Math.min(0.08, duration * 0.02);
    const safeEnd = Math.max(safeStart + 0.05, duration - 0.06);
    const extractedFiles: File[] = [];
    let blankCount = 0;

    for (let i = 0; i < frameCount; i++) {
      const ratio = frameCount > 1 ? i / (frameCount - 1) : 0;
      const timestamp = safeStart + ratio * (safeEnd - safeStart);

      const seekPromise = waitForEvent(video, "seeked", 6000);
      video.currentTime = timestamp;
      await seekPromise;
      await waitForDecodedFrame(video);

      ctx.fillStyle = "#1D1D1B";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(video, 0, 0, width, height);

      // On first 3 frames, retry once if GPU texture wasn't flushed yet
      if (i < 3 && isCanvasBlank(ctx, width, height)) {
        await new Promise((r) => window.setTimeout(r, 180));
        ctx.drawImage(video, 0, 0, width, height);
      }

      if (isCanvasBlank(ctx, width, height)) {
        blankCount += 1;
        if (i === 2 && blankCount === 3) {
          throw new Error(
            "This video's codec (likely iPhone HEVC/HDR .MOV) rendered blank frames in this browser. Please export as standard MP4 (H.264) or upload Batch 360° Photos instead."
          );
        }
      }

      const { blob, ext } = await canvasToWebpBlob(canvas, quality);

      const padded = String(i + 1).padStart(3, "0");
      const frameFile = new File([blob], `spin-frame-${padded}.${ext}`, {
        type: blob.type,
      });
      extractedFiles.push(frameFile);

      onProgress?.({
        stage: "extracting",
        current: i + 1,
        total: frameCount,
      });
    }

    return extractedFiles;
  } finally {
    video.pause();
    video.removeAttribute("src");
    video.load();
    video.remove();
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Sorts a batch of photo files naturally by filename (e.g. photo_2 before photo_10)
 * and compresses each photo to <=1080px WebP.
 */
export async function compressPhotoBatchToWebp(
  files: File[],
  onProgress?: (progress: SpinProcessProgress) => void,
  maxWidth = DEFAULT_MAX_WIDTH,
  quality = DEFAULT_WEBP_QUALITY
): Promise<File[]> {
  const sorted = [...files].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, {
      numeric: true,
      sensitivity: "base",
    })
  );

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) {
    throw new Error("Canvas 2D context unavailable.");
  }

  const output: File[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const file = sorted[i];
    const objUrl = URL.createObjectURL(file);

    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error(`Failed to decode ${file.name}`));
        el.src = objUrl;
      });

      const { width, height } = computeTargetDimensions(
        img.naturalWidth || img.width,
        img.naturalHeight || img.height,
        maxWidth
      );
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      const { blob, ext } = await canvasToWebpBlob(canvas, quality);
      const padded = String(i + 1).padStart(3, "0");
      output.push(
        new File([blob], `spin-photo-${padded}.${ext}`, {
          type: blob.type,
        })
      );

      onProgress?.({
        stage: "compressing",
        current: i + 1,
        total: sorted.length,
      });
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  }

  return output;
}

/**
 * Uploads an ordered array of frame Files to /api/upload (Vercel Blob)
 * in parallel batches while preserving exact frame ordering.
 */
export async function uploadSpinFramesInBatches(
  frames: File[],
  onProgress?: (progress: SpinProcessProgress) => void,
  batchSize = 4
): Promise<string[]> {
  const total = frames.length;
  const urls: string[] = new Array(total);
  let completed = 0;

  for (let start = 0; start < total; start += batchSize) {
    const slice = frames.slice(start, start + batchSize);
    const batchResults = await Promise.all(
      slice.map(async (frameFile, offset) => {
        const url = await uploadToVercelBlob(frameFile, "cars");
        completed += 1;
        onProgress?.({
          stage: "uploading",
          current: completed,
          total,
        });
        return { index: start + offset, url };
      })
    );

    for (const item of batchResults) {
      urls[item.index] = item.url;
    }
  }

  return urls;
}
