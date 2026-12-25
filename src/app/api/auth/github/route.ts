import { NextResponse } from "next/server";
import {
  authConfig,
  callbackUrl,
  createOAuthState,
  OAUTH_STATE_COOKIE,
  oauthStateCookieOptions,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { clientId } = authConfig();
    const state = createOAuthState();
    const authorizeUrl = new URL("https://github.com/login/oauth/authorize");
    authorizeUrl.searchParams.set("client_id", clientId);
    authorizeUrl.searchParams.set("redirect_uri", callbackUrl());
    authorizeUrl.searchParams.set("scope", "read:user");
    authorizeUrl.searchParams.set("state", state);
    const response = NextResponse.redirect(authorizeUrl);
    response.cookies.set(OAUTH_STATE_COOKIE, state, oauthStateCookieOptions());
    return response;
  } catch {
    return NextResponse.json(
      { error: "GitHub sign-in is not configured on this deployment." },
      { status: 503 },
    );
  }
}
