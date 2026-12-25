import type { Photograph } from "../data/models";
import { photoCategories } from "../data/models";

export function cloudinaryUrl(
  publicId: string,
  width: number,
  cloudName: string,
) {
  if (!Number.isFinite(width))
    throw new Error("Image width must be a finite number.");
  if (!/^[a-zA-Z0-9_-]+$/.test(cloudName))
    throw new Error("A valid Cloudinary cloud name is required.");
  if (!publicId || publicId.split("/").some((part) => part === ".." || !part))
    throw new Error("Invalid Cloudinary public ID.");
  const encoded = publicId.split("/").map(encodeURIComponent).join("/");
  return `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto,w_${Math.max(64, Math.min(2560, Math.round(width)))},c_limit/${encoded}`;
}
export function photoUrl(photo: Photograph, width = 1200) {
  const publicId = photo.publicId || photo.cloudinaryPublicId;
  if (publicId) {
    return cloudinaryUrl(
      publicId,
      width,
      photo.cloudName || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "",
    );
  }
  if (photo.imageUrl?.startsWith("/") && !photo.imageUrl.startsWith("//"))
    return photo.imageUrl;
  if (photo.imageUrl) {
    const url = new URL(photo.imageUrl);
    if (url.protocol === "https:" && url.hostname === "res.cloudinary.com")
      return url.toString();
  }
  throw new Error(
    `Photograph ${photo.id} needs a local image URL or a Cloudinary asset.`,
  );
}

export function parsePhotographs(input: unknown): Photograph[] {
  if (!Array.isArray(input))
    throw new Error("Photography content must be an array.");
  const ids = new Set<string>();
  return input.map((value: unknown) => {
    if (!value || typeof value !== "object")
      throw new Error("Invalid photograph entry.");
    const p = value as Record<string, unknown>;
    for (const key of ["id", "title", "alt"] as const) {
      if (typeof p[key] !== "string" || !p[key].trim())
        throw new Error(`Photograph requires a non-empty ${key}.`);
    }
    if (ids.has(p.id as string))
      throw new Error(`Duplicate photograph ID: ${p.id}`);
    ids.add(p.id as string);
    if (
      !Number.isInteger(p.width) ||
      Number(p.width) <= 0 ||
      !Number.isInteger(p.height) ||
      Number(p.height) <= 0
    )
      throw new Error(
        `Photograph ${p.id} requires positive integer dimensions.`,
      );
    const publicId = p.publicId || p.cloudinaryPublicId;
    if (typeof publicId !== "string" && typeof p.imageUrl !== "string")
      throw new Error(
        `Photograph ${p.id} needs a Cloudinary public ID or local image URL.`,
      );
    if (!photoCategories.includes(p.category as Photograph["category"]))
      throw new Error(`Photograph ${p.id} has an unknown category.`);
    if (!Array.isArray(p.tags) || p.tags.some((tag) => typeof tag !== "string"))
      throw new Error(`Photograph ${p.id} requires a tags array.`);
    for (const field of [
      "publicId",
      "cloudinaryPublicId",
      "cloudName",
      "imageUrl",
      "date",
      "location",
      "description",
      "camera",
      "lens",
      "story",
      "blurDataURL",
    ]) {
      if (p[field] !== undefined && typeof p[field] !== "string")
        throw new Error(`Photograph ${p.id}: ${field} must be a string.`);
    }
    photoUrl(p as Photograph);
    return p as Photograph;
  });
}
