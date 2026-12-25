import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { photographs as fallbackPhotographs } from "@/data/portfolio";
import {
  photoCategories,
  type PhotoCategory,
  type Photograph,
  type PhotographMetadata,
} from "@/data/models";
import {
  categoryFolder,
  hasCloudinaryServerConfig,
  metadataContext,
  resourceContext,
  searchPhotographyAssets,
  type CloudinaryResource,
} from "./cloudinary";

export const PHOTOGRAPHY_CACHE_TAG = "portfolio-photography-assets";

const MAX_LENGTHS = {
  title: 160,
  alt: 300,
  description: 600,
  location: 160,
  camera: 120,
  lens: 120,
  story: 1000,
  tag: 50,
};

function text(value: unknown, name: string, max: number, required = false) {
  if (value === undefined || value === null || value === "") {
    if (required) throw new Error(`${name} is required.`);
    return undefined;
  }
  if (typeof value !== "string") throw new Error(`${name} is invalid.`);
  const result = value.trim();
  if (required && !result) throw new Error(`${name} is required.`);
  if (result.length > max) throw new Error(`${name} is too long.`);
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(result))
    throw new Error(`${name} contains unsupported characters.`);
  return result || undefined;
}

function validDate(value: string | undefined) {
  if (!value) return undefined;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Date is invalid.");
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value)
    throw new Error("Date is invalid.");
  return value;
}

function normalizedTags(value: unknown) {
  if (!Array.isArray(value)) throw new Error("Tags must be an array.");
  if (value.length > 20)
    throw new Error("A photograph can have at most 20 tags.");
  return value.map((tag) => {
    if (typeof tag !== "string") throw new Error("Tags are invalid.");
    const normalized = tag.trim().toLowerCase().replace(/\s+/g, "-");
    if (
      !normalized ||
      normalized.length > MAX_LENGTHS.tag ||
      !/^[a-z0-9][a-z0-9_-]*$/.test(normalized)
    )
      throw new Error(
        "Tags may contain letters, numbers, hyphens, and underscores.",
      );
    return normalized;
  });
}

export function validatePhotoMetadata(input: unknown): PhotographMetadata {
  if (!input || typeof input !== "object")
    throw new Error("Photo metadata is invalid.");
  const value = input as Record<string, unknown>;
  const category = value.category;
  if (!photoCategories.includes(category as PhotoCategory))
    throw new Error("Category is invalid.");
  const featured = value.featured === undefined ? false : value.featured;
  if (typeof featured !== "boolean")
    throw new Error("Featured status is invalid.");
  return {
    title: text(value.title, "Title", MAX_LENGTHS.title, true)!,
    alt: text(value.alt, "Alt text", MAX_LENGTHS.alt, true)!,
    description: text(
      value.description,
      "Description",
      MAX_LENGTHS.description,
    ),
    location: text(value.location, "Location", MAX_LENGTHS.location),
    date: validDate(text(value.date, "Date", 10)),
    category: category as PhotoCategory,
    tags: normalizedTags(value.tags ?? []),
    camera: text(value.camera, "Camera", MAX_LENGTHS.camera),
    lens: text(value.lens, "Lens", MAX_LENGTHS.lens),
    story: text(value.story, "Story", MAX_LENGTHS.story),
    featured,
  };
}

function legacyFor(resource: CloudinaryResource) {
  return fallbackPhotographs.find(
    (photo) =>
      photo.publicId === resource.public_id ||
      photo.cloudinaryPublicId === resource.public_id,
  );
}

export function cloudinaryResourceToPhotograph(
  resource: CloudinaryResource,
  legacy?: Photograph,
): Photograph {
  const context = resourceContext(resource.context);
  const category = photoCategories.includes(context.category as PhotoCategory)
    ? (context.category as PhotoCategory)
    : (legacy?.category ?? "Personal moments");
  const systemTags = new Set(["photography", categoryFolder(category)]);
  const tags = (resource.tags ?? legacy?.tags ?? []).filter(
    (tag) => !systemTags.has(tag),
  );
  const fallbackTitle =
    resource.public_id.split("/").at(-1) || "Untitled photograph";
  return {
    id: resource.asset_id || resource.public_id,
    title: context.title || legacy?.title || fallbackTitle,
    alt: context.alt || legacy?.alt || "Photograph",
    width: resource.width,
    height: resource.height,
    publicId: resource.public_id,
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    description: context.description || legacy?.description,
    date: context.date || legacy?.date,
    location: context.location || legacy?.location,
    category,
    tags,
    camera: context.camera || legacy?.camera,
    lens: context.lens || legacy?.lens,
    story: context.story || legacy?.story,
    featured: context.featured === "true" || legacy?.featured,
    exif: legacy?.exif,
    blurDataURL: legacy?.blurDataURL,
    createdAt: resource.created_at,
    bytes: resource.bytes,
    assetFolder:
      resource.asset_folder ||
      resource.public_id.split("/").slice(0, -1).join("/"),
  };
}

export function resourcesToPhotographs(resources: CloudinaryResource[]) {
  return resources.map((resource) =>
    cloudinaryResourceToPhotograph(resource, legacyFor(resource)),
  );
}

const cachedPhotographyResources = unstable_cache(
  async () => {
    const resources: CloudinaryResource[] = [];
    let cursor: string | undefined;
    for (let page = 0; page < 20; page += 1) {
      const result = await searchPhotographyAssets(cursor);
      resources.push(...result.resources);
      cursor = result.next_cursor;
      if (!cursor) break;
    }
    return resources;
  },
  [PHOTOGRAPHY_CACHE_TAG],
  { tags: [PHOTOGRAPHY_CACHE_TAG], revalidate: 60 },
);

export async function getPublicPhotographs() {
  if (!hasCloudinaryServerConfig()) return fallbackPhotographs;
  try {
    return resourcesToPhotographs(await cachedPhotographyResources());
  } catch (error) {
    console.error(
      "[photography] Cloudinary read failed; managed collection unavailable.",
      error instanceof Error ? error.message : "unknown error",
    );
    return [];
  }
}

export async function getAdminPhotographs(cursor?: string) {
  const result = await searchPhotographyAssets(cursor);
  return {
    photos: resourcesToPhotographs(result.resources),
    nextCursor: result.next_cursor ?? null,
  };
}

export function revalidatePhotography() {
  revalidateTag(PHOTOGRAPHY_CACHE_TAG, "max");
  revalidatePath("/photography");
}

export { metadataContext };
