"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import {
  photoCategories,
  type Photograph,
  type PhotographMetadata,
} from "@/data/models";
import { photoUrl } from "@/lib/media";
import { PhotoMetadataFields } from "./photo-metadata-fields";

const acceptedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const maxFileSize = 20 * 1024 * 1024;

type UploadDraft = {
  id: string;
  file: File;
  previewUrl: string;
  metadata: PhotographMetadata;
  status: "ready" | "uploading" | "success" | "error";
  error?: string;
};

type ApiPhotoResponse = {
  photos?: Photograph[];
  nextCursor?: string | null;
  error?: string;
};

const emptyMetadata = (title = ""): PhotographMetadata => ({
  title,
  alt: "",
  category: "Personal moments",
  tags: [],
  featured: false,
});

function metadataFromPhoto(photo: Photograph): PhotographMetadata {
  return {
    title: photo.title,
    alt: photo.alt,
    description: photo.description,
    date: photo.date,
    location: photo.location,
    category: photo.category,
    tags: photo.tags,
    camera: photo.camera,
    lens: photo.lens,
    story: photo.story,
    featured: photo.featured === true,
  };
}

function csrfToken() {
  const token = document.cookie
    .split("; ")
    .find((part) => part.startsWith("portfolio_admin_csrf="))
    ?.split("=")[1];
  return token || "";
}

function requestHeaders(json = false) {
  return {
    ...(json ? { "Content-Type": "application/json" } : {}),
    "x-csrf-token": csrfToken(),
  };
}

function baseName(fileName: string) {
  return fileName
    .replace(/\.[^/.]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim()
    .slice(0, 160);
}

function formatBytes(bytes?: number) {
  if (!bytes) return "Unknown size";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(value?: string) {
  if (!value) return "Date not set";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
    new Date(value),
  );
}

function errorMessage(value: unknown, fallback: string) {
  return value &&
    typeof value === "object" &&
    "error" in value &&
    typeof value.error === "string"
    ? value.error
    : fallback;
}

export function PhotographyAdmin({ adminLogin }: { adminLogin: string }) {
  const [photos, setPhotos] = useState<Photograph[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<UploadDraft[]>([]);
  const [editor, setEditor] = useState<Photograph | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Photograph | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const nextCursorRef = useRef<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const editDialog = useRef<HTMLDialogElement>(null);
  const deleteDialog = useRef<HTMLDialogElement>(null);

  const loadPhotos = useCallback(async (reset = false) => {
    setLoading(true);
    setError("");
    try {
      const cursor = reset ? "" : nextCursorRef.current;
      const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
      const response = await fetch(`/api/admin/photography${query}`, {
        credentials: "same-origin",
        cache: "no-store",
      });
      const body = (await response.json()) as ApiPhotoResponse;
      if (!response.ok)
        throw new Error(errorMessage(body, "Could not load photographs."));
      setPhotos((current) =>
        reset ? body.photos || [] : [...current, ...(body.photos || [])],
      );
      setNextCursor(body.nextCursor || null);
      nextCursorRef.current = body.nextCursor || null;
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not load photographs.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPhotos(true);
  }, [loadPhotos]);

  useEffect(() => {
    const urls = drafts.map((draft) => draft.previewUrl);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [drafts]);

  useEffect(() => {
    if (editor && editDialog.current && !editDialog.current.open)
      editDialog.current.showModal();
  }, [editor]);

  useEffect(() => {
    if (deleteTarget && deleteDialog.current && !deleteDialog.current.open)
      deleteDialog.current.showModal();
  }, [deleteTarget]);

  function addFiles(files: FileList | File[]) {
    const additions: UploadDraft[] = [];
    for (const file of Array.from(files)) {
      if (!acceptedTypes.has(file.type)) {
        setError(`${file.name}: choose a JPG, PNG, WebP, or AVIF image.`);
        continue;
      }
      if (file.size > maxFileSize) {
        setError(`${file.name}: the maximum file size is 20 MB.`);
        continue;
      }
      additions.push({
        id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
        file,
        previewUrl: URL.createObjectURL(file),
        metadata: emptyMetadata(baseName(file.name)),
        status: "ready",
      });
    }
    if (additions.length) {
      setError("");
      setDrafts((current) => [...current, ...additions]);
    }
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) addFiles(event.target.files);
    event.target.value = "";
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    if (event.dataTransfer.files.length) addFiles(event.dataTransfer.files);
  }

  function updateDraft(id: string, metadata: PhotographMetadata) {
    setDrafts((current) =>
      current.map((draft) =>
        draft.id === id ? { ...draft, metadata, error: undefined } : draft,
      ),
    );
  }

  function removeDraft(id: string) {
    setDrafts((current) => {
      const draft = current.find((item) => item.id === id);
      if (draft) URL.revokeObjectURL(draft.previewUrl);
      return current.filter((item) => item.id !== id);
    });
  }

  async function uploadDraft(draft: UploadDraft) {
    setDrafts((current) =>
      current.map((item) =>
        item.id === draft.id
          ? { ...item, status: "uploading", error: undefined }
          : item,
      ),
    );
    try {
      const planResponse = await fetch("/api/admin/photography/signature", {
        method: "POST",
        headers: requestHeaders(true),
        credentials: "same-origin",
        body: JSON.stringify({
          fileName: draft.file.name,
          fileType: draft.file.type,
          fileSize: draft.file.size,
          metadata: draft.metadata,
        }),
      });
      const plan = (await planResponse.json()) as Record<string, unknown>;
      if (!planResponse.ok)
        throw new Error(errorMessage(plan, "Could not prepare upload."));
      const form = new FormData();
      form.append("file", draft.file);
      for (const key of [
        "apiKey",
        "timestamp",
        "signature",
        "publicId",
        "tags",
        "context",
        "allowedFormats",
        "maxFileSize",
      ]) {
        const value = plan[key];
        if (typeof value === "string")
          form.append(
            key === "apiKey"
              ? "api_key"
              : key === "publicId"
                ? "public_id"
                : key === "allowedFormats"
                  ? "allowed_formats"
                  : key === "maxFileSize"
                    ? "max_file_size"
                    : key,
            value,
          );
      }
      const uploadResponse = await fetch(String(plan.uploadUrl), {
        method: "POST",
        body: form,
      });
      if (!uploadResponse.ok) {
        const uploadBody = (await uploadResponse
          .json()
          .catch(() => null)) as unknown;
        throw new Error(
          errorMessage(uploadBody, "Cloudinary rejected the upload."),
        );
      }
      setDrafts((current) =>
        current.map((item) =>
          item.id === draft.id ? { ...item, status: "success" } : item,
        ),
      );
      return true;
    } catch (reason) {
      setDrafts((current) =>
        current.map((item) =>
          item.id === draft.id
            ? {
                ...item,
                status: "error",
                error:
                  reason instanceof Error ? reason.message : "Upload failed.",
              }
            : item,
        ),
      );
      return false;
    }
  }

  async function uploadAll() {
    const ready = drafts.filter(
      (draft) => draft.status === "ready" || draft.status === "error",
    );
    if (!ready.length) return;
    setWorking(true);
    setStatus("");
    let uploaded = 0;
    for (const draft of ready) if (await uploadDraft(draft)) uploaded += 1;
    if (uploaded) {
      await fetch("/api/admin/photography", {
        method: "POST",
        headers: requestHeaders(),
        credentials: "same-origin",
      });
      setStatus(
        `${uploaded} ${uploaded === 1 ? "photograph" : "photographs"} uploaded.`,
      );
      setDrafts((current) =>
        current.filter((draft) => draft.status !== "success"),
      );
      await loadPhotos(true);
    }
    setWorking(false);
  }

  async function saveEditor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor) return;
    setWorking(true);
    setError("");
    try {
      const response = await fetch("/api/admin/photography", {
        method: "PATCH",
        headers: requestHeaders(true),
        credentials: "same-origin",
        body: JSON.stringify({ publicId: editor.publicId, metadata: editor }),
      });
      const body = (await response.json()) as unknown;
      if (!response.ok)
        throw new Error(errorMessage(body, "Could not save photograph."));
      setStatus("Photograph updated.");
      setEditor(null);
      editDialog.current?.close();
      await loadPhotos(true);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Could not save photograph.",
      );
    } finally {
      setWorking(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget?.publicId) return;
    setWorking(true);
    setError("");
    try {
      const response = await fetch("/api/admin/photography", {
        method: "DELETE",
        headers: requestHeaders(true),
        credentials: "same-origin",
        body: JSON.stringify({ publicId: deleteTarget.publicId }),
      });
      const body = (await response.json()) as unknown;
      if (!response.ok)
        throw new Error(errorMessage(body, "Could not delete photograph."));
      setPhotos((current) =>
        current.filter((photo) => photo.id !== deleteTarget.id),
      );
      setStatus("Photograph deleted.");
      setDeleteTarget(null);
      deleteDialog.current?.close();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not delete photograph.",
      );
    } finally {
      setWorking(false);
    }
  }

  async function logout() {
    setWorking(true);
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: requestHeaders(),
      credentials: "same-origin",
    });
    router.push("/admin/photography?logged_out=1");
  }

  const visiblePhotos = photos.filter((photo) => {
    const matchesCategory =
      category === "All categories" || photo.category === category;
    const needle = search.trim().toLowerCase();
    const haystack = [
      photo.title,
      photo.alt,
      photo.location,
      photo.category,
      ...photo.tags,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return matchesCategory && (!needle || haystack.includes(needle));
  });

  return (
    <>
      <div className="admin-toolbar">
        <div>
          <p className="eyebrow">
            <span>PRIVATE WORKSPACE</span>
            <span className="status-dot" />
          </p>
          <h1>
            Photography <em>admin.</em>
          </h1>
          <p className="page-description">
            Signed in as {adminLogin}. Cloudinary is the managed collection.
          </p>
        </div>
        <button
          className="button secondary"
          type="button"
          onClick={() => void logout()}
          disabled={working}
        >
          Sign out
        </button>
      </div>

      {error ? (
        <p className="admin-status admin-status-error" role="alert">
          {error}
        </p>
      ) : null}
      {status ? (
        <p className="admin-status" role="status">
          {status}
        </p>
      ) : null}

      <section className="admin-panel" aria-labelledby="upload-heading">
        <div className="admin-panel-heading">
          <div>
            <p className="eyebrow">
              <span>NEW ASSETS</span>
            </p>
            <h2 id="upload-heading">Upload photographs</h2>
          </div>
          <span className="admin-hint">
            JPG, PNG, WebP, or AVIF · 20 MB max
          </span>
        </div>
        <label
          className="admin-dropzone"
          htmlFor="photo-file-input"
          onDragOver={(event) => event.preventDefault()}
          onDrop={onDrop}
        >
          <strong>Choose files or drop them here</strong>
          <span>
            Multiple files are supported. Metadata is required for each asset.
          </span>
          <input
            id="photo-file-input"
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            onChange={onFileChange}
          />
        </label>
        {drafts.length ? (
          <div className="admin-file-list">
            {drafts.map((draft) => (
              <article className="admin-upload-item" key={draft.id}>
                <div className="admin-upload-preview">
                  <Image
                    src={draft.previewUrl}
                    alt=""
                    fill
                    sizes="160px"
                    unoptimized
                  />
                </div>
                <div className="admin-upload-copy">
                  <strong>{draft.file.name}</strong>
                  <span>
                    {formatBytes(draft.file.size)} · {draft.status}
                  </span>
                  {draft.error ? (
                    <small className="admin-error">{draft.error}</small>
                  ) : null}
                </div>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => removeDraft(draft.id)}
                  disabled={draft.status === "uploading"}
                >
                  Remove
                </button>
                <PhotoMetadataFields
                  value={draft.metadata}
                  onChange={(value) => updateDraft(draft.id, value)}
                  idPrefix={`upload-${draft.id}`}
                  disabled={draft.status === "uploading"}
                />
              </article>
            ))}
            <button
              className="button primary"
              type="button"
              onClick={() => void uploadAll()}
              disabled={working}
            >
              {working ? "Uploading…" : "Upload selected photographs"}
            </button>
          </div>
        ) : null}
      </section>

      <section className="admin-panel" aria-labelledby="collection-heading">
        <div className="admin-panel-heading">
          <div>
            <p className="eyebrow">
              <span>MANAGED COLLECTION</span>
            </p>
            <h2 id="collection-heading">Published assets</h2>
          </div>
          <button
            className="button secondary"
            type="button"
            onClick={() => void loadPhotos(true)}
            disabled={loading}
          >
            Refresh
          </button>
        </div>
        <div className="admin-filters">
          <label className="field">
            <span className="sr-only">Search photographs</span>
            <input
              className="field-input"
              type="search"
              placeholder="Search title, tags, location…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label className="field">
            <span className="sr-only">Filter by category</span>
            <select
              className="field-input"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option>All categories</option>
              {photoCategories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        {loading && !photos.length ? (
          <p className="admin-empty">Loading Cloudinary assets…</p>
        ) : null}
        {!loading && !visiblePhotos.length ? (
          <p className="admin-empty">No managed photographs match this view.</p>
        ) : null}
        <div className="admin-photo-grid">
          {visiblePhotos.map((photo) => (
            <article className="admin-photo-card" key={photo.id}>
              <div className="admin-photo-image">
                <Image
                  src={photoUrl(photo, 640)}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 33vw"
                />
              </div>
              <div className="admin-photo-meta">
                <div className="admin-photo-title">
                  <h3>{photo.title}</h3>
                  {photo.featured ? (
                    <span className="tag">Featured</span>
                  ) : null}
                </div>
                <p>
                  {photo.category}
                  {photo.location ? ` · ${photo.location}` : ""}
                </p>
                <small>
                  {photo.width} × {photo.height} · {formatBytes(photo.bytes)} ·{" "}
                  {formatDate(photo.createdAt || photo.date)}
                </small>
                {photo.tags.length ? (
                  <div className="project-tags">
                    {photo.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                ) : null}
                <div className="admin-card-actions">
                  <button
                    className="button secondary"
                    type="button"
                    onClick={() => setEditor(photo)}
                  >
                    Edit metadata
                  </button>
                  <button
                    className="button danger-button"
                    type="button"
                    onClick={() => setDeleteTarget(photo)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
        {nextCursor ? (
          <button
            className="button secondary admin-load-more"
            type="button"
            onClick={() => void loadPhotos(false)}
            disabled={loading}
          >
            {loading ? "Loading…" : "Load more"}
          </button>
        ) : null}
      </section>

      <dialog
        className="admin-dialog"
        ref={editDialog}
        onCancel={() => setEditor(null)}
      >
        {editor ? (
          <form method="dialog" onSubmit={(event) => void saveEditor(event)}>
            <div className="admin-dialog-heading">
              <div>
                <p className="eyebrow">
                  <span>EDIT ASSET</span>
                </p>
                <h2>{editor.title}</h2>
              </div>
              <button
                className="icon-button"
                type="button"
                aria-label="Close edit dialog"
                onClick={() => {
                  setEditor(null);
                  editDialog.current?.close();
                }}
              >
                ×
              </button>
            </div>
            <PhotoMetadataFields
              value={metadataFromPhoto(editor)}
              onChange={(metadata) => setEditor({ ...editor, ...metadata })}
              idPrefix="edit-photo"
              disabled={working}
            />
            <div className="admin-dialog-actions">
              <button
                className="button secondary"
                type="button"
                onClick={() => {
                  setEditor(null);
                  editDialog.current?.close();
                }}
              >
                Cancel
              </button>
              <button
                className="button primary"
                type="submit"
                disabled={working}
              >
                {working ? "Saving…" : "Save metadata"}
              </button>
            </div>
          </form>
        ) : null}
      </dialog>

      <dialog
        className="admin-dialog admin-danger"
        ref={deleteDialog}
        onCancel={() => setDeleteTarget(null)}
      >
        {deleteTarget ? (
          <div>
            <div className="admin-dialog-heading">
              <div>
                <p className="eyebrow">
                  <span>DELETE ASSET</span>
                </p>
                <h2>Remove this photograph?</h2>
              </div>
              <button
                className="icon-button"
                type="button"
                aria-label="Close delete dialog"
                onClick={() => {
                  setDeleteTarget(null);
                  deleteDialog.current?.close();
                }}
              >
                ×
              </button>
            </div>
            <p>
              This permanently removes <strong>{deleteTarget.title}</strong>{" "}
              from Cloudinary and the public gallery. This cannot be undone.
            </p>
            <div className="admin-dialog-actions">
              <button
                className="button secondary"
                type="button"
                onClick={() => {
                  setDeleteTarget(null);
                  deleteDialog.current?.close();
                }}
              >
                Keep photograph
              </button>
              <button
                className="button primary"
                type="button"
                onClick={() => void confirmDelete()}
                disabled={working}
              >
                {working ? "Deleting…" : "Delete permanently"}
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
