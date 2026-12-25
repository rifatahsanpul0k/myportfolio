import { NextRequest, NextResponse } from "next/server";
import {
  authConfig,
  callbackUrl,
  OAUTH_STATE_COOKIE,
  oauthStateCookieOptions,
  setAdminSessionCookies,
  verifyOAuthState,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

function failure(code: string) {
  const response = NextResponse.redirect(
    new URL(
      `/admin/photography?error=${encodeURIComponent(code)}`,
      callbackUrl(),
    ),
  );
  response.cookies.set(OAUTH_STATE_COOKIE, "", {
    ...oauthStateCookieOptions(),
    maxAge: 0,
  });
  return response;
}

export async function GET(request: NextRequest) {
  try {
    const { clientId, clientSecret, adminLogin } = authConfig();
    const code = request.nextUrl.searchParams.get("code");
    const state = request.nextUrl.searchParams.get("state");
    const expectedState = request.cookies.get(OAUTH_STATE_COOKIE)?.value;
    if (!code || !verifyOAuthState(expectedState, state || ""))
      return failure("invalid_state");

    const tokenResponse = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "User-Agent": "Rifat-Pulock-Portfolio",
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: callbackUrl(),
        }),
        cache: "no-store",
      },
    );
    if (!tokenResponse.ok) return failure("github_error");
    const token = (await tokenResponse.json()) as { access_token?: string };
    if (!token.access_token) return failure("github_error");

    const userResponse = await fetch("https://api.github.com/user", {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token.access_token}`,
        "User-Agent": "Rifat-Pulock-Portfolio",
      },
      cache: "no-store",
    });
    if (!userResponse.ok) return failure("github_error");
    const user = (await userResponse.json()) as { login?: string };
    if (user.login !== adminLogin) return failure("unauthorized_account");

    const response = NextResponse.redirect(
      new URL("/admin/photography", callbackUrl()),
    );
    setAdminSessionCookies(response, user.login);
    response.cookies.set(OAUTH_STATE_COOKIE, "", {
      ...oauthStateCookieOptions(),
      maxAge: 0,
    });
    return response;
  } catch {
    return failure("github_error");
  }
}
