import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { isAdminAuthenticated } from "@/lib/admin-session";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as HandleUploadBody;
    const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();

    if (!blobToken) {
      return NextResponse.json(
        {
          error:
            "BLOB_READ_WRITE_TOKEN is not configured in Vercel Project Settings.",
        },
        { status: 503 }
      );
    }

    const jsonResponse = await handleUpload({
      body,
      request,
      token: blobToken,
      onBeforeGenerateToken: async () => {
        const authenticated = await isAdminAuthenticated();
        if (!authenticated) {
          throw new Error("Unauthorized");
        }

        return {
          allowedContentTypes: [
            "model/gltf-binary",
            "application/octet-stream",
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/avif",
          ],
          maximumSizeInBytes: 150 * 1024 * 1024, // 150 MB for high-detail Meshy/Blender .glb models
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {
        // Public URL is returned directly to the admin client to save in Firestore
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to authorize upload.";
    const status = message === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
