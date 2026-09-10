"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Landscape } from "./landscape";
import { Icon } from "./icon";
import type { EventType, Place, TimelineEvent } from "@/data/models";
import { dateLabel } from "@/lib/dates";

const labels: Partial<Record<EventType, string>> = {
  education: "Education",
  certification: "Certification",
  location: "A place called home",
  travel: "Exploration",
  project: "Engineering",
  learning: "Learning",
};
export function PlaceExplorer({ places }: { places: Place[] }) {
  const [selected, setSelected] = useState(places[0].id);
  useEffect(() => {
    const readHash = () => {
      const id = window.location.hash.slice(1);
      if (places.some((p) => p.id === id)) setSelected(id);
    };
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, [places]);
  const place = places.find((p) => p.id === selected) || places[0];
  return (
    <section className="place-explorer" aria-label="Places in my story">
      <div className="place-visual">
        <Landscape />
        <span className="illustration-label">
          Landscape illustration · not a location photograph
        </span>
      </div>
      <div className="place-details">
        <p className="eyebrow">
          <Icon name="compass" size={18} /> THE BANGLADESH NOTEBOOK
        </p>
        <div
          className="place-buttons"
          role="group"
          aria-label="Explore a place"
        >
          {places.map((p) => (
            <button
              id={p.id}
              key={p.id}
              aria-pressed={selected === p.id}
              onClick={() => {
                setSelected(p.id);
                history.replaceState(null, "", `#${p.id}`);
              }}
            >
              {p.name}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <span className="tag">{place.kind.toUpperCase()}</span>
          <h2>{place.name}</h2>
          <p>{place.description}</p>
          {place.story && <p>{place.story}</p>}
          <p className="place-date">
            {place.date
              ? dateLabel(place.date)
              : "An undated chapter. The memory has its place here."}
          </p>
          {place.latitude !== undefined && place.longitude !== undefined && (
            <a
              className="text-link"
              href={`https://www.openstreetmap.org/?mlat=${place.latitude}&mlon=${place.longitude}#map=12/${place.latitude}/${place.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Explore the location <Icon name="external" size={15} />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
function TimelineItems({ events }: { events: TimelineEvent[] }) {
  return (
    <ol className="timeline-list">
      {events.map((event) => (
        <li className="timeline-item" key={event.id}>
          <div className="timeline-date">
            {event.date ? (
              <time dateTime={event.date}>{dateLabel(event.date)}</time>
            ) : (
              event.year || "Undated"
            )}
            {event.expected && <span>Expected</span>}
          </div>
          <div>
            <p className="eyebrow">{labels[event.type] || event.type}</p>
            <h3>{event.title}</h3>
            {event.description && <p>{event.description}</p>}
            {event.links?.map((link) => (
              <Link className="text-link" key={link.url} href={link.url}>
                {link.label}
                <Icon name="arrow" size={13} />
              </Link>
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}
export function JourneyTimeline({ events }: { events: TimelineEvent[] }) {
  const [filter, setFilter] = useState("all");
  const filters = [
    { id: "all", label: "All chapters" },
    { id: "education", label: "Education" },
    { id: "certification", label: "Learning & credentials" },
    { id: "places", label: "Places & travel" },
    { id: "project", label: "Projects" },
  ];
  const visible = events.filter(
    (event) =>
      filter === "all" ||
      (filter === "places"
        ? ["location", "travel"].includes(event.type)
        : event.type === filter),
  );
  const dated = visible
    .filter((e) => e.date || e.year)
    .sort((a, b) =>
      (a.date || String(a.year)).localeCompare(b.date || String(b.year)),
    );
  const undated = visible.filter((e) => !e.date && !e.year);
  return (
    <section className="journey-section" aria-labelledby="timeline-heading">
      <p className="eyebrow">THE THREAD SO FAR</p>
      <h2 id="timeline-heading">
        One chapter <em>at a time.</em>
      </h2>
      <div className="filter-bar" role="group" aria-label="Filter timeline">
        {filters.map((f) => (
          <button
            key={f.id}
            className="filter-button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <p className="results-label" role="status">
        {visible.length} chapters
      </p>
      {dated.length > 0 && (
        <>
          <h3 className="timeline-group-label">Along the timeline</h3>
          <TimelineItems events={dated} />
        </>
      )}
      {undated.length > 0 && (
        <>
          <h3 className="timeline-group-label">Chapters beyond the calendar</h3>
          <p className="journey-caveat">
            These places and projects belong to my story. Their dates are not
            recorded here, so they aren’t placed in a made-up chronology.
          </p>
          <TimelineItems events={undated} />
        </>
      )}
      {visible.length === 0 && (
        <p className="note">No chapters in this category yet.</p>
      )}
    </section>
  );
}
