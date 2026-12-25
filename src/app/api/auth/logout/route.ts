import { NextRequest, NextResponse } from "next/server";
import {
  AuthError,
  clearAdminSessionCookies,
  requireAdminRequest,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    requireAdminRequest(request, true);
    const response = NextResponse.redirect(
      new URL("/admin/photography?logged_out=1", request.url),
      303,
    );
    clearAdminSessionCookies(response);
    return response;
  } catch (error) {
    const status = error instanceof AuthError ? error.status : 500;
    return NextResponse.json(
      {
        error:
          status === 500 ? "Unable to sign out." : "Sign-out request rejected.",
      },
      { status },
    );
  }
}
