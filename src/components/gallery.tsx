"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Photograph } from "@/data/models";
import { photoCategories } from "@/data/models";
import { photoUrl } from "@/lib/media";
import { Icon } from "./icon";

function GalleryImage({
  photo,
  full = false,
  eager = false,
}: {
  photo: Photograph;
  full?: boolean;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (failed)
    return (
      <span className="image-unavailable" role="img" aria-label={photo.alt}>
        This photograph is temporarily unavailable.
      </span>
    );

  return (
    <Image
      src={photoUrl(photo, full ? 2400 : 1400)}
      alt={photo.alt}
      fill
      sizes={
        full
          ? "min(90vw, 1200px)"
          : "(max-width: 30rem) 100vw, (max-width: 47.5rem) 50vw, (max-width: 65.625rem) 33vw, 25vw"
      }
      style={{ objectFit: full ? "contain" : "cover" }}
      loading={eager ? "eager" : "lazy"}
      placeholder={photo.blurDataURL ? "blur" : "empty"}
      blurDataURL={photo.blurDataURL}
      onError={() => setFailed(true)}
    />
  );
}

function focusableControls(dialog: HTMLDialogElement) {
  return Array.from(
    dialog.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]',
    ),
  );
}

export function Gallery({ photos }: { photos: Photograph[] }) {
  const [filter, setFilter] = useState("All frames");
  const [selected, setSelected] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  const visible = photos.filter(
    (photo) => filter === "All frames" || photo.category === filter,
  );
  const photo = visible.find((item) => item.id === selected);
  const index = visible.findIndex((item) => item.id === selected);
  const isOpen = Boolean(photo);

  useEffect(() => {
    if (!isOpen) return;

    const element = dialog.current;
    previousFocus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    if (element && !element.open) element.showModal();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      if (element?.open) element.close();
      document.body.style.overflow = oldOverflow;
      previousFocus.current?.focus();
      previousFocus.current = null;
    };
  }, [isOpen]);

  function step(direction: number) {
    if (visible.length < 2 || index < 0) return;
    setSelected(
      visible[(index + direction + visible.length) % visible.length].id,
    );
  }

  return (
    <>
      <div className="filter-bar" role="group" aria-label="Filter photographs">
        {["All frames", ...photoCategories].map((category) => (
          <button
            type="button"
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
          {visible.map((item, itemIndex) => (
            <button
              type="button"
              className="gallery-photo"
              key={item.id}
              onClick={() => setSelected(item.id)}
              aria-label={`Open photograph: ${item.title}`}
            >
              <span
                className="gallery-photo-image"
                style={{ aspectRatio: `${item.width} / ${item.height}` }}
              >
                <GalleryImage photo={item} eager={itemIndex === 0} />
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
              type="button"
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
          onCancel={(event) => {
            event.preventDefault();
            setSelected(null);
          }}
          onTouchStart={(event) => {
            touchStartX.current = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const start = touchStartX.current;
            const end = event.changedTouches[0]?.clientX;
            touchStartX.current = null;
            if (
              start === null ||
              end === undefined ||
              Math.abs(end - start) < 48
            )
              return;
            step(end < start ? 1 : -1);
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Tab" && dialog.current) {
              const controls = focusableControls(dialog.current);
              if (controls.length) {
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
              type="button"
              className="icon-button"
              onClick={() => setSelected(null)}
              aria-label="Close photograph"
              autoFocus
            >
              <Icon name="close" />
            </button>
          </div>
          <div className="lightbox-image">
            <GalleryImage key={photo.id} photo={photo} full eager />
          </div>
          <div className="lightbox-caption">
            <div>
              <h2 id="photo-title">{photo.title}</h2>
              {photo.description && <p>{photo.description}</p>}
              <div className="lightbox-meta">
                {photo.location && <span>{photo.location}</span>}
                {photo.date && <time dateTime={photo.date}>{photo.date}</time>}
                {photo.camera && <span>{photo.camera}</span>}
                {photo.lens && <span>{photo.lens}</span>}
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
                type="button"
                className="icon-button"
                aria-label="Previous photograph"
                onClick={() => step(-1)}
                disabled={visible.length < 2}
              >
                <Icon name="arrow" />
              </button>
              <button
                type="button"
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
