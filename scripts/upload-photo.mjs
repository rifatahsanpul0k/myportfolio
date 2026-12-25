import { readFile, stat, writeFile, rename } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { parseArgs } from "node:util";
import { extname } from "node:path";

// Local authoring tool only. Credentials never enter the Next.js application.
const categories = [
  "Travel",
  "Landscape",
  "Nature",
  "Street",
  "People",
  "Architecture",
  "Personal moments",
];
const { values } = parseArgs({
  options: {
    file: { type: "string" },
    title: { type: "string" },
    alt: { type: "string" },
    category: { type: "string" },
    location: { type: "string" },
    date: { type: "string" },
    camera: { type: "string" },
    description: { type: "string" },
    story: { type: "string" },
    lens: { type: "string" },
    tags: { type: "string" },
    help: { type: "boolean" },
  },
});
if (values.help) {
  console.log(
    'npm run media:upload -- --file /absolute/path/photo.jpg --title "A real title" --alt "Describe the photograph" --category Landscape [--location "Place"] [--date YYYY-MM-DD] [--camera "Device"] [--tags "tag,tag"]',
  );
  process.exit(0);
}
try {
  for (const field of ["file", "title", "alt", "category"])
    if (!values[field]?.trim()) throw new Error(`--${field} is required.`);
  if (!categories.includes(values.category))
    throw new Error(`--category must be one of: ${categories.join(", ")}.`);
  if (
    values.date &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(values.date) ||
      new Date(values.date).toISOString().slice(0, 10) !== values.date)
  )
    throw new Error("--date must be a real date in YYYY-MM-DD format.");
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !/^[a-zA-Z0-9_-]+$/.test(cloud) || !key || !secret)
    throw new Error(
      "Set Cloudinary cloud name, API key, and API secret in .env.local before uploading.",
    );
  const info = await stat(values.file);
  if (!info.isFile() || info.size > 20 * 1024 * 1024 || info.size === 0)
    throw new Error("Choose a non-empty image file smaller than 20 MB.");
  const mime = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".avif": "image/avif",
  }[extname(values.file).toLowerCase()];
  if (!mime)
    throw new Error("Only JPG, PNG, WebP, and AVIF photographs are supported.");
  const destination = new URL("../src/data/photography.json", import.meta.url);
  const photos = JSON.parse(await readFile(destination, "utf8"));
  if (!Array.isArray(photos))
    throw new Error("photography.json must contain an array.");
  const id = randomUUID();
  const params = {
    overwrite: "false",
    public_id: `portfolio/photography/${values.category.toLowerCase().replaceAll(" ", "-")}/${id}`,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  const signature = createHash("sha1")
    .update(
      Object.entries(params)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}=${v}`)
        .join("&") + secret,
    )
    .digest("hex");
  const form = new FormData();
  for (const [k, v] of Object.entries(params)) form.append(k, v);
  form.append("api_key", key);
  form.append("signature", signature);
  form.append(
    "file",
    new Blob([await readFile(values.file)], { type: mime }),
    `photograph${extname(values.file)}`,
  );
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
    { method: "POST", body: form, signal: AbortSignal.timeout(90_000) },
  );
  if (!response.ok)
    throw new Error(
      `Cloudinary rejected the upload (HTTP ${response.status}). Check your credentials and account settings.`,
    );
  const result = await response.json();
  if (
    result.resource_type !== "image" ||
    !Number.isInteger(result.width) ||
    result.width <= 0 ||
    !Number.isInteger(result.height) ||
    result.height <= 0 ||
    result.public_id !== params.public_id
  )
    throw new Error(
      "Unexpected upload response; the local gallery was not changed.",
    );
  const entry = {
    id,
    title: values.title.trim(),
    alt: values.alt.trim(),
    category: values.category,
    width: result.width,
    height: result.height,
    publicId: result.public_id,
    cloudName: cloud,
    tags:
      values.tags
        ?.split(",")
        .map((tag) => tag.trim())
        .filter(Boolean) || [],
  };
  for (const field of [
    "location",
    "date",
    "camera",
    "lens",
    "description",
    "story",
  ])
    if (values[field]) entry[field] = values[field];
  const temporary = new URL(
    `../src/data/.photography-${id}.tmp`,
    import.meta.url,
  );
  await writeFile(
    temporary,
    JSON.stringify([...photos, entry], null, 2) + "\n",
  );
  await rename(temporary, destination);
  console.log(
    `Uploaded ${entry.title}. Added its metadata to src/data/photography.json. Rebuild the site to publish it.`,
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : "Upload failed.");
  process.exitCode = 1;
}
