import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAdminRequest } from "@/lib/auth";
import {
  CLOUDINARY_ALLOWED_FORMATS,
  CLOUDINARY_MAX_FILE_SIZE,
  createUploadPlan,
} from "@/lib/cloudinary";
import { validatePhotoMetadata } from "@/lib/photography";

export const dynamic = "force-dynamic";

const mimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export async function POST(request: NextRequest) {
  try {
    requireAdminRequest(request, true);
    const body = (await request.json()) as Record<string, unknown>;
    const fileName = body.fileName;
    const fileType = body.fileType;
    const fileSize = body.fileSize;
    if (
      typeof fileName !== "string" ||
      !fileName.trim() ||
      fileName.length > 255 ||
      typeof fileType !== "string" ||
      !mimeTypes.has(fileType) ||
      typeof fileSize !== "number" ||
      !Number.isInteger(fileSize) ||
      fileSize <= 0 ||
      fileSize > CLOUDINARY_MAX_FILE_SIZE
    )
      return NextResponse.json(
        {
          error: `Choose a JPG, PNG, WebP, or AVIF image smaller than ${Math.round(CLOUDINARY_MAX_FILE_SIZE / 1024 / 1024)} MB.`,
        },
        { status: 400 },
      );
    const metadata = validatePhotoMetadata(body.metadata);
    return NextResponse.json({
      ...createUploadPlan(metadata),
      allowedFormats: CLOUDINARY_ALLOWED_FORMATS,
    });
  } catch (error) {
    const status = error instanceof AuthError ? error.status : 400;
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Upload preparation failed.",
      },
      { status },
    );
  }
}
