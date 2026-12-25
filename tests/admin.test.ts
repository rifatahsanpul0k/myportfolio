import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createAdminSessionValue,
  verifyAdminSessionValue,
  verifyOAuthState,
} from "../src/lib/auth";
import {
  cloudinarySignature,
  isPhotographyPublicId,
} from "../src/lib/cloudinary";
import {
  cloudinaryResourceToPhotograph,
  validatePhotoMetadata,
} from "../src/lib/photography";

process.env.AUTH_SECRET = "test-only-secret-with-at-least-32-characters";
process.env.GITHUB_CLIENT_ID = "test-client";
process.env.GITHUB_CLIENT_SECRET = "test-secret";
process.env.ADMIN_GITHUB_LOGIN = "rifatahsanpul0k";
process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = "test-cloud";

const validMetadata = {
  title: "A quiet frame",
  alt: "A quiet frame beneath an overcast sky",
  category: "Landscape",
  tags: ["quiet", "overcast-sky"],
  featured: true,
};

test("admin sessions are signed, expiring, and allowlisted", () => {
  const value = createAdminSessionValue("rifatahsanpul0k", "csrf-token", 1000);
  const session = verifyAdminSessionValue(value, 1001);
  assert.equal(session?.login, "rifatahsanpul0k");
  assert.equal(session?.csrf, "csrf-token");
  assert.equal(verifyAdminSessionValue(`${value}tampered`, 1001), null);
  assert.equal(verifyAdminSessionValue(value, 8 * 60 * 60 * 1000 + 1000), null);
  assert.throws(() =>
    createAdminSessionValue("someone-else", "csrf-token", 1000),
  );
});

test("OAuth state comparison is exact", () => {
  assert.equal(verifyOAuthState("state", "state"), true);
  assert.equal(verifyOAuthState("state", "other"), false);
  assert.equal(verifyOAuthState(undefined, "state"), false);
});

test("photography public IDs are constrained to the managed prefix", () => {
  assert.equal(
    isPhotographyPublicId("portfolio/photography/landscape/asset"),
    true,
  );
  assert.equal(
    isPhotographyPublicId("portfolio/photography/landscape/../asset"),
    false,
  );
  assert.equal(isPhotographyPublicId("portfolio/projects/asset"), false);
  assert.equal(
    isPhotographyPublicId("portfolio/photography/asset?delete=true"),
    false,
  );
});

test("photo metadata validation normalizes tags and rejects unsafe input", () => {
  const metadata = validatePhotoMetadata({
    ...validMetadata,
    tags: [" Quiet frame ", "travel"],
  });
  assert.deepEqual(metadata.tags, ["quiet-frame", "travel"]);
  assert.throws(() => validatePhotoMetadata({ ...validMetadata, alt: "" }));
  assert.throws(() =>
    validatePhotoMetadata({ ...validMetadata, category: "Unknown" }),
  );
  assert.throws(() =>
    validatePhotoMetadata({ ...validMetadata, date: "2024-02-30" }),
  );
  assert.throws(() =>
    validatePhotoMetadata({ ...validMetadata, tags: ["bad tag!"] }),
  );
  assert.throws(() =>
    validatePhotoMetadata({ ...validMetadata, tags: Array(21).fill("tag") }),
  );
});

test("Cloudinary signatures sort fields and assets map from context metadata", () => {
  assert.equal(
    cloudinarySignature(
      { timestamp: "1700000000", public_id: "asset" },
      "secret",
    ),
    "e0755ba6fdfd9b2fcca44211eef11c6163767f21",
  );
  const photograph = cloudinaryResourceToPhotograph({
    asset_id: "asset-id",
    public_id: "portfolio/photography/nature/asset",
    width: 1200,
    height: 800,
    bytes: 120000,
    tags: ["photography", "nature", "birds"],
    context: {
      custom: {
        title: "Morning birds",
        alt: "Birds crossing a pale morning sky",
        category: "Nature",
        featured: "true",
        location: "Wetland",
      },
    },
  });
  assert.equal(photograph.title, "Morning birds");
  assert.equal(photograph.category, "Nature");
  assert.deepEqual(photograph.tags, ["birds"]);
  assert.equal(photograph.featured, true);
  assert.equal(photograph.cloudName, "test-cloud");
});
