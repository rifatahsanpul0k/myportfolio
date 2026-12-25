import { createHash, randomUUID } from "node:crypto";
import type { PhotographMetadata } from "@/data/models";

export const PHOTOGRAPHY_PREFIX = "portfolio/photography";
export const CLOUDINARY_MAX_FILE_SIZE = 20 * 1024 * 1024;
export const CLOUDINARY_ALLOWED_FORMATS = "jpg,jpeg,png,webp,avif";

export type CloudinaryResource = {
  asset_id?: string;
  public_id: string;
  resource_type?: string;
  type?: string;
  width: number;
  height: number;
  bytes?: number;
  created_at?: string;
  secure_url?: string;
  tags?: string[];
  context?: { custom?: Record<string, string> } | Record<string, string>;
  asset_folder?: string;
};

type CloudinaryConfig = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
};

export function cloudinaryConfig(): CloudinaryConfig {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (
    !cloudName ||
    !/^[a-zA-Z0-9_-]+$/.test(cloudName) ||
    !apiKey ||
    !apiSecret
  )
    throw new Error("Cloudinary server configuration is incomplete.");
  return { cloudName, apiKey, apiSecret };
}

export function hasCloudinaryServerConfig() {
  try {
    cloudinaryConfig();
    return true;
  } catch {
    return false;
  }
}

export function isPhotographyPublicId(publicId: string) {
  return (
    publicId.startsWith(`${PHOTOGRAPHY_PREFIX}/`) &&
    publicId.length <= 255 &&
    publicId
      .split("/")
      .every((part) => part && part !== "." && part !== "..") &&
    !/[?&#%<>+\\]/.test(publicId)
  );
}

export function categoryFolder(category: PhotographMetadata["category"]) {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function contextEscape(value: string) {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll("|", "\\|")
    .replaceAll("=", "\\=");
}

export function metadataContext(metadata: PhotographMetadata) {
  const values: Record<string, string> = {
    title: metadata.title,
    alt: metadata.alt,
    category: metadata.category,
    featured: String(metadata.featured),
  };
  for (const key of [
    "description",
    "date",
    "location",
    "camera",
    "lens",
    "story",
  ] as const) {
    const value = metadata[key];
    if (value) values[key] = value;
  }
  return Object.entries(values)
    .map(([key, value]) => `${key}=${contextEscape(value)}`)
    .join("|");
}

export function resourceContext(
  context: CloudinaryResource["context"],
): Record<string, string> {
  if (!context || typeof context !== "object") return {};
  if (
    "custom" in context &&
    context.custom &&
    typeof context.custom === "object"
  )
    return context.custom;
  return context as Record<string, string>;
}

export function cloudinarySignature(
  params: Record<string, string | number>,
  apiSecret = cloudinaryConfig().apiSecret,
) {
  const serialized = Object.entries(params)
    .filter(
      ([, value]) => value !== "" && value !== undefined && value !== null,
    )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
  return createHash("sha1").update(`${serialized}${apiSecret}`).digest("hex");
}

async function cloudinaryRequest<T>(path: string, init: RequestInit = {}) {
  const config = cloudinaryConfig();
  const headers = new Headers(init.headers);
  headers.set(
    "Authorization",
    `Basic ${Buffer.from(`${config.apiKey}:${config.apiSecret}`).toString("base64")}`,
  );
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${config.cloudName}/${path}`,
    { ...init, headers, cache: "no-store" },
  );
  if (!response.ok)
    throw new Error(`Cloudinary request failed (${response.status}).`);
  return (await response.json()) as T;
}

export async function searchPhotographyAssets(cursor?: string) {
  const body: Record<string, string | number> = {
    expression: `resource_type:image AND type:upload AND public_id=${PHOTOGRAPHY_PREFIX}/*`,
    max_results: 100,
    sort_by: JSON.stringify([{ created_at: "desc" }]),
  };
  if (cursor) body.next_cursor = cursor;
  return cloudinaryRequest<{
    resources: CloudinaryResource[];
    next_cursor?: string;
  }>("resources/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function signedUploadRequest(path: string, params: Record<string, string>) {
  const { cloudName, apiKey, apiSecret } = cloudinaryConfig();
  const signature = cloudinarySignature(params, apiSecret);
  const form = new FormData();
  for (const [key, value] of Object.entries({
    ...params,
    api_key: apiKey,
    signature,
  }))
    form.append(key, value);
  return fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${path}`, {
    method: "POST",
    body: form,
    cache: "no-store",
  });
}

export function createUploadPlan(metadata: PhotographMetadata) {
  const { cloudName, apiKey, apiSecret } = cloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const publicId = `${PHOTOGRAPHY_PREFIX}/${categoryFolder(metadata.category)}/${randomUUID()}`;
  const tags = [
    "photography",
    categoryFolder(metadata.category),
    ...metadata.tags,
  ].join(",");
  const context = metadataContext(metadata);
  const signedParams = {
    public_id: publicId,
    timestamp,
    tags,
    context,
    allowed_formats: CLOUDINARY_ALLOWED_FORMATS,
    max_file_size: String(CLOUDINARY_MAX_FILE_SIZE),
  };
  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    cloudName,
    apiKey,
    publicId,
    timestamp,
    signature: cloudinarySignature(signedParams, apiSecret),
    tags,
    context,
    allowedFormats: CLOUDINARY_ALLOWED_FORMATS,
    maxFileSize: String(CLOUDINARY_MAX_FILE_SIZE),
  };
}

export async function updateCloudinaryMetadata(
  publicId: string,
  metadata: PhotographMetadata,
) {
  if (!isPhotographyPublicId(publicId))
    throw new Error("Invalid photography asset.");
  const context = metadataContext(metadata);
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const contextReset = await signedUploadRequest("image/context", {
    command: "remove_all",
    public_ids: publicId,
    timestamp,
  });
  if (!contextReset.ok) throw new Error("Cloudinary metadata update failed.");
  if (context) {
    const contextAdd = await signedUploadRequest("image/context", {
      command: "add",
      context,
      public_ids: publicId,
      timestamp: Math.floor(Date.now() / 1000).toString(),
    });
    if (!contextAdd.ok) throw new Error("Cloudinary metadata update failed.");
  }
  const tags = [
    "photography",
    categoryFolder(metadata.category),
    ...metadata.tags,
  ].join(",");
  const tagParams: Record<string, string> = {
    command: tags ? "replace" : "remove_all",
    public_ids: publicId,
    timestamp: Math.floor(Date.now() / 1000).toString(),
  };
  if (tags) tagParams.tag = tags;
  const tagsResponse = await signedUploadRequest("image/tags", tagParams);
  if (!tagsResponse.ok) throw new Error("Cloudinary tag update failed.");
}

export async function destroyCloudinaryPhoto(publicId: string) {
  if (!isPhotographyPublicId(publicId))
    throw new Error("Invalid photography asset.");
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const response = await signedUploadRequest("image/destroy", {
    invalidate: "true",
    public_id: publicId,
    timestamp,
  });
  if (!response.ok) throw new Error("Cloudinary deletion failed.");
}
