"use client";
import Image from "next/image";
import { CldImage } from "next-cloudinary";
import { useEffect, useRef, useState } from "react";
import type { Photograph } from "@/data/models";
import { photoCategories } from "@/data/models";
import { photoUrl } from "@/lib/media";
import { Icon } from "./icon";

function GalleryImage({
  photo,
  full = false,
}: {
  photo: Photograph;
  full?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <span className="image-unavailable" role="img" aria-label={photo.alt}>
        This photograph is temporarily unavailable.
      </span>
    );
  if (photo.cloudinaryPublicId) {
    return (
      <CldImage
        src={photo.cloudinaryPublicId}
        alt={photo.alt}
        fill
        sizes={full ? "90vw" : "(max-width: 760px) 45vw, 33vw"}
        width={photo.width}
        height={photo.height}
        config={
          photo.cloudName
            ? { cloud: { cloudName: photo.cloudName } }
            : undefined
        }
        placeholder={photo.blurDataURL ? "blur" : "empty"}
        blurDataURL={photo.blurDataURL}
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <Image
      src={photoUrl(photo)}
      alt={photo.alt}
      fill
      sizes={full ? "90vw" : "(max-width: 760px) 45vw, 33vw"}
      placeholder={photo.blurDataURL ? "blur" : "empty"}
      blurDataURL={photo.blurDataURL}
      onError={() => setFailed(true)}
    />
  );
}
export function Gallery({ photos }: { photos: Photograph[] }) {
  const [filter, setFilter] = useState("All frames");
  const [selected, setSelected] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const visible = photos.filter(
    (p) => filter === "All frames" || p.category === filter,
  );
  const photo = visible.find((p) => p.id === selected);
  const index = visible.findIndex((p) => p.id === selected);
  const isOpen = !!photo;
  useEffect(() => {
    if (!isOpen) return;
    const element = dialog.current;
    const previous = document.activeElement as HTMLElement | null;
    element?.showModal();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      element?.close();
      document.body.style.overflow = oldOverflow;
      previous?.focus();
    };
  }, [isOpen]);
  function step(direction: number) {
    setSelected(
      visible[(index + direction + visible.length) % visible.length].id,
    );
  }
  return (
    <>
      <div className="filter-bar" role="group" aria-label="Filter photographs">
        {["All frames", ...photoCategories].map((category) => (
          <button
            className="filter-button"
            key={category}
            aria-pressed={filter === category}
            onClick={() => {
              setFilter(category);
              setSelected(null);
            }}
          >
            {category}
          </button>
        ))}
      </div>
      <p className="results-label" role="status">
        {visible.length} {visible.length === 1 ? "photograph" : "photographs"}
        {filter !== "All frames" ? ` · ${filter}` : ""}
      </p>
      {visible.length ? (
        <div className="gallery-grid">
          {visible.map((item) => (
            <button
              className="gallery-photo"
              key={item.id}
              onClick={() => setSelected(item.id)}
              aria-label={`Open photograph: ${item.title}`}
            >
              <span className="gallery-photo-image">
                <GalleryImage photo={item} />
              </span>
              <span className="gallery-photo-title">
                {item.title}
                <Icon name="external" size={17} />
              </span>
              <small>
                {[item.location, item.category].filter(Boolean).join(" · ")}
              </small>
            </button>
          ))}
        </div>
      ) : (
        <div className="empty-gallery">
          <Icon name="camera" size={38} />
          <h2>
            {photos.length ? (
              "A chapter still to come."
            ) : (
              <>
                Every frame <em>has a story.</em>
              </>
            )}
          </h2>
          <p>
            {photos.length
              ? `No photographs in ${filter.toLowerCase()} yet. Explore the other collections.`
              : "This journal is waiting for its first photographs. A space for places, small details, and moments worth keeping."}
          </p>
          {filter !== "All frames" && (
            <button
              className="text-button"
              onClick={() => setFilter("All frames")}
            >
              View all frames <Icon name="arrow" size={15} />
            </button>
          )}
        </div>
      )}
      {photo && (
        <dialog
          ref={dialog}
          className="lightbox"
          aria-labelledby="photo-title"
          onClose={() => setSelected(null)}
          onCancel={() => setSelected(null)}
          onClick={(event) => {
            if (event.target === dialog.current) {
              const rect = dialog.current.getBoundingClientRect();
              if (
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom
              )
                setSelected(null);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Tab") {
              const controls = dialog.current?.querySelectorAll<HTMLElement>(
                'button:not([disabled]), a[href], [tabindex="0"]',
              );
              if (controls?.length) {
                const first = controls[0];
                const last = controls[controls.length - 1];
                if (event.shiftKey && document.activeElement === first) {
                  event.preventDefault();
                  last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                  event.preventDefault();
                  first.focus();
                }
              }
            }
            if (event.key === "ArrowRight") {
              event.preventDefault();
              step(1);
            }
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              step(-1);
            }
          }}
        >
          <div className="lightbox-toolbar">
            <span aria-live="polite">
              FRAME {index + 1} / {visible.length}
            </span>
            <button
              className="icon-button"
              onClick={() => setSelected(null)}
              aria-label="Close photograph"
              autoFocus
            >
              <Icon name="close" />
            </button>
          </div>
          <div className="lightbox-image">
            <GalleryImage key={photo.id} photo={photo} full />
          </div>
          <div className="lightbox-caption">
            <div>
              <h2 id="photo-title">{photo.title}</h2>
              {photo.description && <p>{photo.description}</p>}
              <div className="lightbox-meta">
                {photo.location && <span>{photo.location}</span>}
                {photo.date && <time dateTime={photo.date}>{photo.date}</time>}
                {photo.camera && <span>{photo.camera}</span>}
                <span>{photo.category}</span>
              </div>
              {photo.story && <p>{photo.story}</p>}
              {photo.tags.length > 0 && (
                <p>{photo.tags.map((tag) => `#${tag}`).join(" ")}</p>
              )}
              {photo.exif && (
                <div className="lightbox-meta">
                  {Object.entries(photo.exif).map(([key, value]) => (
                    <span key={key}>
                      {key}: {value}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="lightbox-controls">
              <button
                className="icon-button"
                aria-label="Previous photograph"
                onClick={() => step(-1)}
                disabled={visible.length < 2}
              >
                <Icon name="arrow" />
              </button>
              <button
                className="icon-button"
                aria-label="Next photograph"
                onClick={() => step(1)}
                disabled={visible.length < 2}
              >
                <Icon name="arrow" />
              </button>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
