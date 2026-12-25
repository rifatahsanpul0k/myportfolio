"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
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
export function JourneyView({
  places,
  events,
}: {
  places: Place[];
  events: TimelineEvent[];
}) {
  const [category, setCategory] = useState<"life" | "education">("life");
  useEffect(() => {
    const readHash = () => {
      const id = window.location.hash.slice(1);
      if (id === "education") setCategory("education");
      else if (places.some((p) => p.id === id)) setCategory("life");
    };
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, [places]);
  const educationEvents = events
    .filter((e) => e.type === "education" && (e.date || e.year))
    .sort((a, b) =>
      (a.date || String(a.year)).localeCompare(b.date || String(b.year)),
    );
  return (
    <section className="journey-section" aria-label="Journey categories">
      <div className="filter-bar" role="group" aria-label="Journey category">
        <button
          className="filter-button"
          aria-pressed={category === "life"}
          onClick={() => setCategory("life")}
        >
          Life Journey
        </button>
        <button
          className="filter-button"
          aria-pressed={category === "education"}
          onClick={() => setCategory("education")}
        >
          Education
        </button>
      </div>
      {category === "life" ? (
        <ol className="timeline-list" aria-label="Life journey timeline">
          {places.map((place, i) => (
            <li className="timeline-item" id={place.id} key={place.id}>
              <div className="timeline-date">
                {place.date ? (
                  <time dateTime={place.date}>{dateLabel(place.date)}</time>
                ) : (
                  <span>{String(i + 1).padStart(2, "0")}</span>
                )}
              </div>
              <div>
                <p className="eyebrow">
                  {place.kind === "Lived"
                    ? "A place called home"
                    : "Exploration"}
                </p>
                <h3>{place.name}</h3>
                <p>{place.description}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <div id="education">
          <p className="results-label" role="status">
            {educationEvents.length}{" "}
            {educationEvents.length === 1 ? "chapter" : "chapters"}
          </p>
          {educationEvents.length > 0 ? (
            <TimelineItems events={educationEvents} />
          ) : (
            <p className="note">No education entries yet.</p>
          )}
        </div>
      )}
    </section>
  );
}
