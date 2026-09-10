import type { Metadata } from "next";

export function resolveSiteEnvironment(
  env: Record<string, string | undefined>,
) {
  const production = env.VERCEL_ENV === "production";
  if (production && !env.NEXT_PUBLIC_SITE_URL) {
    throw new Error(
      "Set NEXT_PUBLIC_SITE_URL to your HTTPS domain in Vercel Production.",
    );
  }
  const value =
    env.NEXT_PUBLIC_SITE_URL ||
    (env.VERCEL_URL ? `https://${env.VERCEL_URL}` : "http://localhost:3000");
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("NEXT_PUBLIC_SITE_URL must be an absolute URL.");
  }
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must be an HTTP(S) origin without credentials, path, query, or hash.",
    );
  }
  const publicOrigin =
    url.protocol === "https:" &&
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (production && !publicOrigin) {
    throw new Error(
      "Vercel Production requires a public HTTPS NEXT_PUBLIC_SITE_URL.",
    );
  }
  return {
    siteUrl: url,
    isPublicSite: publicOrigin && (!env.VERCEL_ENV || production),
  };
}
export const { siteUrl, isPublicSite } = resolveSiteEnvironment(process.env);
export function pageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/opengraph-image"],
    },
  };
}
export { dateLabel } from "./dates";
