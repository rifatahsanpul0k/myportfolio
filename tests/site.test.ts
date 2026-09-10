import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveSiteEnvironment } from "../src/lib/site";

test("local and Vercel preview environments remain unindexed", () => {
  assert.equal(resolveSiteEnvironment({}).isPublicSite, false);
  const preview = resolveSiteEnvironment({
    VERCEL_ENV: "preview",
    VERCEL_URL: "portfolio-preview.vercel.app",
  });
  assert.equal(preview.siteUrl.origin, "https://portfolio-preview.vercel.app");
  assert.equal(preview.isPublicSite, false);
  assert.equal(
    resolveSiteEnvironment({
      VERCEL_ENV: "preview",
      NEXT_PUBLIC_SITE_URL: "https://example.com",
    }).isPublicSite,
    false,
  );
});

test("production requires a configured HTTPS origin and publishes its canonical URL", () => {
  const production = { VERCEL_ENV: "production" };
  for (const value of [
    undefined,
    "http://localhost:3000",
    "https://localhost",
    "https://[::1]",
    "http://example.com",
    "https://example.com/portfolio",
    "https://user:password@example.com",
    "https://example.com?preview=1",
    "invalid",
  ]) {
    assert.throws(() =>
      resolveSiteEnvironment({ ...production, NEXT_PUBLIC_SITE_URL: value }),
    );
  }
  const result = resolveSiteEnvironment({
    ...production,
    NEXT_PUBLIC_SITE_URL: "https://example.com",
  });
  assert.equal(result.siteUrl.origin, "https://example.com");
  assert.equal(result.isPublicSite, true);
});
