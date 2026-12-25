import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { siteUrl } from "./site";

export const SESSION_COOKIE = "portfolio_admin_session";
export const CSRF_COOKIE = "portfolio_admin_csrf";
export const OAUTH_STATE_COOKIE = "portfolio_github_oauth_state";
const SESSION_LIFETIME_SECONDS = 8 * 60 * 60;
const STATE_LIFETIME_SECONDS = 10 * 60;

export type AdminSession = {
  login: string;
  csrf: string;
  expiresAt: number;
};

export class AuthError extends Error {
  constructor(
    public readonly status: 401 | 403 | 419,
    message = "Authentication required.",
  ) {
    super(message);
  }
}

function authSecret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32)
    throw new Error("AUTH_SECRET must contain at least 32 characters.");
  return value;
}

export function authConfig() {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const adminLogin = process.env.ADMIN_GITHUB_LOGIN;
  if (!clientId || !clientSecret || !adminLogin)
    throw new Error("GitHub OAuth is not configured.");
  return { clientId, clientSecret, adminLogin, secret: authSecret() };
}

export function isAuthConfigured() {
  try {
    authConfig();
    return true;
  } catch {
    return false;
  }
}

function encode(value: string) {
  return Buffer.from(value, "utf8").toString("base64url");
}

function decode(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function signature(value: string, secret = authSecret()) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function signed(value: string) {
  return `${value}.${signature(value)}`;
}

function verifySigned(value: string) {
  const [payload, provided] = value.split(".");
  if (!payload || !provided) return null;
  const expected = signature(payload);
  const actualBytes = Buffer.from(provided);
  const expectedBytes = Buffer.from(expected);
  if (
    actualBytes.length !== expectedBytes.length ||
    !timingSafeEqual(actualBytes, expectedBytes)
  )
    return null;
  return payload;
}

export function createOAuthState() {
  return randomBytes(32).toString("base64url");
}

export function verifyOAuthState(
  expected: string | undefined,
  received: string,
) {
  if (!expected || !received) return false;
  const expectedBytes = Buffer.from(expected);
  const receivedBytes = Buffer.from(received);
  return (
    expectedBytes.length === receivedBytes.length &&
    timingSafeEqual(expectedBytes, receivedBytes)
  );
}

export function createAdminSessionValue(
  login: string,
  csrf = randomBytes(32).toString("base64url"),
  now = Date.now(),
) {
  const { adminLogin } = authConfig();
  if (login !== adminLogin) throw new AuthError(403, "Unauthorized account.");
  const session: AdminSession = {
    login,
    csrf,
    expiresAt: now + SESSION_LIFETIME_SECONDS * 1000,
  };
  return signed(encode(JSON.stringify(session)));
}

export function verifyAdminSessionValue(
  value: string | undefined,
  now = Date.now(),
): AdminSession | null {
  if (!value) return null;
  try {
    const payload = verifySigned(value);
    if (!payload) return null;
    const session = JSON.parse(decode(payload)) as Partial<AdminSession>;
    const { adminLogin } = authConfig();
    if (
      session.login !== adminLogin ||
      typeof session.csrf !== "string" ||
      typeof session.expiresAt !== "number" ||
      session.expiresAt <= now
    )
      return null;
    return session as AdminSession;
  } catch {
    return null;
  }
}

function secureCookies() {
  return process.env.NODE_ENV === "production";
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: secureCookies(),
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_LIFETIME_SECONDS,
  };
}

export function csrfCookieOptions() {
  return {
    httpOnly: false,
    secure: secureCookies(),
    sameSite: "strict" as const,
    path: "/",
    maxAge: SESSION_LIFETIME_SECONDS,
  };
}

export function oauthStateCookieOptions() {
  return {
    httpOnly: true,
    secure: secureCookies(),
    sameSite: "lax" as const,
    path: "/api/auth/github/callback",
    maxAge: STATE_LIFETIME_SECONDS,
  };
}

export function callbackUrl() {
  return new URL("/api/auth/github/callback", siteUrl).toString();
}

export function setAdminSessionCookies(response: NextResponse, login: string) {
  const csrf = randomBytes(32).toString("base64url");
  const value = createAdminSessionValue(login, csrf);
  response.cookies.set(SESSION_COOKIE, value, sessionCookieOptions());
  response.cookies.set(CSRF_COOKIE, csrf, csrfCookieOptions());
}

export function clearAdminSessionCookies(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, "", {
    ...sessionCookieOptions(),
    maxAge: 0,
  });
  response.cookies.set(CSRF_COOKIE, "", {
    ...csrfCookieOptions(),
    maxAge: 0,
  });
  response.cookies.set(OAUTH_STATE_COOKIE, "", {
    ...oauthStateCookieOptions(),
    maxAge: 0,
  });
}

export async function getAdminSession() {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  return verifyAdminSessionValue(value);
}

export function requireAdminRequest(
  request: Request & {
    cookies: { get: (name: string) => { value: string } | undefined };
  },
  csrf = false,
) {
  const session = verifyAdminSessionValue(
    request.cookies.get(SESSION_COOKIE)?.value,
  );
  if (!session) throw new AuthError(401);
  if (csrf) {
    const origin = request.headers.get("origin");
    if (origin && origin !== siteUrl.origin)
      throw new AuthError(419, "Invalid request origin.");
    const header = request.headers.get("x-csrf-token");
    const cookie = request.cookies.get(CSRF_COOKIE)?.value;
    if (
      !header ||
      !cookie ||
      !verifyOAuthState(session.csrf, header) ||
      cookie !== header
    )
      throw new AuthError(419, "Invalid request token.");
  }
  return session;
}
