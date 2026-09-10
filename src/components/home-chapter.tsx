"use client";

import { useState, type ReactNode } from "react";

/** One content tree: expandable on phones, fully visible on larger screens. */
export function HomeChapter({
  id,
  number,
  title,
  description,
  children,
}: {
  id: string;
  number: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="home-chapter" data-expanded={expanded} id={id}>
      <h2 className="home-chapter-heading">
        <button
          type="button"
          className="home-chapter-toggle"
          aria-expanded={expanded}
          aria-controls={`${id}-content`}
          aria-labelledby={`${id}-title`}
          aria-describedby={`${id}-description`}
          onClick={() => setExpanded((value) => !value)}
        >
          <span className="home-chapter-number" aria-hidden="true">
            {number}
          </span>
          <span className="home-chapter-label">
            <span id={`${id}-title`}>{title}</span>
            <span id={`${id}-description`} className="home-chapter-description">
              {description}
            </span>
          </span>
          <span className="home-chapter-indicator" aria-hidden="true">
            +
          </span>
        </button>
      </h2>
      <div className="home-chapter-content" id={`${id}-content`}>
        {children}
      </div>
    </div>
  );
}
