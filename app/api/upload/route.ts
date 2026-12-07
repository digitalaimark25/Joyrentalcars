import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { isAdminAuthenticated } from "@/lib/admin-session";

const ALLOWED_IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "avif", "heic"]);
const ALLOWED_MODEL_EXTS = new Set(["glb"]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_MODEL_BYTES = 50 * 1024 * 1024; // 50 MB

export async function POST(request: Request) {
  try {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
    if (!blobToken) {
      return NextResponse.json(
        {
          error:
            "BLOB_READ_WRITE_TOKEN is not configured. Add it in .env.local or Vercel Project Settings.",
        },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = formData.get("folder");
    const folder =
      typeof folderRaw === "string" && /^[a-z0-9_-]+$/i.test(folderRaw)
        ? folderRaw
        : "uploads";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const isImage = ALLOWED_IMAGE_EXTS.has(ext) || file.type.startsWith("image/");
    const isModel = ALLOWED_MODEL_EXTS.has(ext);

    if (!isImage && !isModel) {
      return NextResponse.json(
        {
          error:
            "Unsupported file type. Allowed: .jpg, .jpeg, .png, .webp, .avif, .glb",
        },
        { status: 400 }
      );
    }

    const maxBytes = isModel ? MAX_MODEL_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxBytes) {
      return NextResponse.json(
        {
          error: `File exceeds limit (${isModel ? "50MB" : "10MB"}).`,
        },
        { status: 400 }
      );
    }

    const safeName = file.name
      .replace(/[^a-zA-Z0-9._-]/g, "-")
      .replace(/-+/g, "-");
    const pathname = `joy-car-rental/${folder}/${Date.now()}-${safeName}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const blob = await put(pathname, buffer, {
      access: "public",
      addRandomSuffix: true,
      token: blobToken,
      contentType: isModel
        ? "model/gltf-binary"
        : file.type || "application/octet-stream",
    });

    return NextResponse.json({ url: blob.url, pathname: blob.pathname });
  } catch (error) {
    console.error("Upload API error:", error);
    const rawMsg =
      error instanceof Error ? error.message : "Unknown upload error";
    const safeMsg = rawMsg.replace(/vercel_blob_rw_[a-zA-Z0-9_-]+/g, "[REDACTED]");
    return NextResponse.json(
      { error: `Failed to upload file to Vercel Blob: ${safeMsg}` },
      { status: 500 }
    );
  }
}
