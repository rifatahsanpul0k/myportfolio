import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAdminRequest } from "@/lib/auth";
import {
  destroyCloudinaryPhoto,
  isPhotographyPublicId,
  updateCloudinaryMetadata,
} from "@/lib/cloudinary";
import {
  getAdminPhotographs,
  revalidatePhotography,
  validatePhotoMetadata,
} from "@/lib/photography";

export const dynamic = "force-dynamic";

function authFailure(error: unknown) {
  const status = error instanceof AuthError ? error.status : 400;
  return NextResponse.json(
    {
      error:
        error instanceof AuthError
          ? "Admin access required."
          : error instanceof Error
            ? error.message
            : "Photography request failed.",
    },
    { status },
  );
}

export async function GET(request: NextRequest) {
  try {
    requireAdminRequest(request);
    const cursor = request.nextUrl.searchParams.get("cursor") || undefined;
    if (cursor && cursor.length > 512)
      return NextResponse.json(
        { error: "Invalid pagination cursor." },
        { status: 400 },
      );
    return NextResponse.json(await getAdminPhotographs(cursor));
  } catch (error) {
    return authFailure(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    requireAdminRequest(request, true);
    revalidatePhotography();
    return NextResponse.json({ revalidated: true });
  } catch (error) {
    return authFailure(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    requireAdminRequest(request, true);
    const body = (await request.json()) as Record<string, unknown>;
    if (
      typeof body.publicId !== "string" ||
      !isPhotographyPublicId(body.publicId)
    )
      return NextResponse.json(
        { error: "Invalid photography asset." },
        { status: 400 },
      );
    const metadata = validatePhotoMetadata(body.metadata);
    await updateCloudinaryMetadata(body.publicId, metadata);
    revalidatePhotography();
    return NextResponse.json({ updated: true });
  } catch (error) {
    return authFailure(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    requireAdminRequest(request, true);
    const body = (await request.json()) as Record<string, unknown>;
    if (
      typeof body.publicId !== "string" ||
      !isPhotographyPublicId(body.publicId)
    )
      return NextResponse.json(
        { error: "Invalid photography asset." },
        { status: 400 },
      );
    await destroyCloudinaryPhoto(body.publicId);
    revalidatePhotography();
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return authFailure(error);
  }
}
