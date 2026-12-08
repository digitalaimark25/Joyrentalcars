import { upload } from "@vercel/blob/client";

async function optimizeImageIfNeeded(file: File): Promise<File> {
  // Only optimize raster images (skip .glb models and already-small WebP frames)
  if (!file.type.startsWith("image/")) return file;
  if (file.type === "image/webp" && file.size <= 1.2 * 1024 * 1024) return file;

  const objUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode image"));
      el.src = objUrl;
    });

    const maxWidth = 1600;
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    const scale = w > maxWidth ? maxWidth / w : 1;
    const targetW = Math.max(1, Math.round(w * scale));
    const targetH = Math.max(1, Math.round(h * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(
        (b) =>
          b && b.size > 0
            ? resolve(b)
            : canvas.toBlob(resolve, "image/jpeg", 0.85),
        "image/webp",
        0.85
      )
    );

    if (!blob) return file;
    const ext = blob.type === "image/webp" ? "webp" : "jpg";
    const baseName = file.name.replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}.${ext}`, { type: blob.type });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(objUrl);
  }
}

export async function uploadToVercelBlob(
  file: File,
  folder: "cars" | "models" | "gallery"
): Promise<string> {
  const readyFile =
    folder === "models" ? file : await optimizeImageIfNeeded(file);

  // Use direct browser-to-Vercel-Blob client upload for .glb models or any file > 3.5MB
  // (bypasses Vercel's 4.5MB serverless request body limit, supports up to 150MB with multipart)
  if (folder === "models" || readyFile.size > 3.5 * 1024 * 1024) {
    const safeName = readyFile.name
      .replace(/[^a-zA-Z0-9._-]/g, "-")
      .replace(/-+/g, "-");
    const pathname = `joy-car-rental/${folder}/${Date.now()}-${safeName}`;

    const blob = await upload(pathname, readyFile, {
      access: "public",
      handleUploadUrl: "/api/blob-client-upload",
      contentType:
        folder === "models"
          ? "model/gltf-binary"
          : readyFile.type || "application/octet-stream",
      multipart: readyFile.size > 5 * 1024 * 1024,
    });

    return blob.url;
  }

  const formData = new FormData();
  formData.append("file", readyFile);
  formData.append("folder", folder);

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  const text = await res.text();
  let data: { url?: string; error?: string } = {};
  try {
    data = JSON.parse(text) as { url?: string; error?: string };
  } catch {
    throw new Error(
      res.status === 413
        ? "File is too large for serverless upload (max 4.5MB)."
        : `Upload failed (HTTP ${res.status}).`
    );
  }

  if (!res.ok || !data.url) {
    throw new Error(data.error || `Upload failed (HTTP ${res.status}).`);
  }

  return data.url;
}
