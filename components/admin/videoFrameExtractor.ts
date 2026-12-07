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
        resolve(); // Resolve on timeout to avoid hanging on quirky video keyframes
      }
    }, timeoutMs);

    const onEvent = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        target.removeEventListener(eventName, onEvent);
        resolve();
      }
    };

    const onError = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        target.removeEventListener(eventName, onEvent);
        reject(new Error("Could not decode the selected video file."));
      }
    };

    target.addEventListener(eventName, onEvent, { once: true });
    target.addEventListener("error", onError, { once: true });
  });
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
        // Fallback to JPEG if browser cannot encode WebP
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
 * Extracts `frameCount` evenly spaced frames from a walk-around video in-browser
 * using an offscreen <video> and <canvas>, resizing to <=1080px WebP (~50KB/frame).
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
  video.playsInline = true;
  video.preload = "auto";
  video.src = objectUrl;

  try {
    await waitForEvent(video, "loadedmetadata", 10000);
    if (video.readyState < 2) {
      await waitForEvent(video, "loadeddata", 10000);
    }

    const duration = video.duration;
    if (!Number.isFinite(duration) || duration <= 0) {
      throw new Error("Video has an invalid or unreadable duration.");
    }

    const { width, height } = computeTargetDimensions(
      video.videoWidth || 1280,
      video.videoHeight || 720,
      maxWidth
    );

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) {
      throw new Error("Canvas 2D context unavailable in this browser.");
    }

    const safeEnd = Math.max(0.02, duration - 0.04);
    const extractedFiles: File[] = [];

    for (let i = 0; i < frameCount; i++) {
      const ratio = frameCount > 1 ? i / (frameCount - 1) : 0;
      const timestamp = Math.min(safeEnd, ratio * safeEnd);

      const seekPromise = waitForEvent(video, "seeked", 5000);
      video.currentTime = timestamp;
      await seekPromise;

      // Yield a paint tick so decoded frame is ready on Safari/iOS & Chrome
      await new Promise<void>((r) => requestAnimationFrame(() => r()));

      ctx.drawImage(video, 0, 0, width, height);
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
