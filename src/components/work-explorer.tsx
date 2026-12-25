"use client";
import { useState } from "react";
import type { Project } from "@/data/portfolio";
import { ProjectCard } from "./project-card";

const allFilters = [
  { label: "All work", match: "" },
  { label: "Backend & real-time", match: "Backend Engineering" },
  { label: "AI systems", match: "AI Systems" },
  { label: "Full stack", match: "Full Stack" },
  { label: "Machine learning", match: "Machine Learning" },
];
export function WorkExplorer({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState("");
  const filters = allFilters.filter(
    (item) =>
      !item.match || projects.some((p) => p.category.includes(item.match)),
  );
  const visible = projects.filter(
    (project) => !filter || project.category.includes(filter),
  );
  return (
    <>
      <div className="filter-bar" role="group" aria-label="Filter projects">
        {filters.map((item) => (
          <button
            key={item.label}
            className="filter-button"
            aria-pressed={filter === item.match}
            onClick={() => setFilter(item.match)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="results-label" role="status">
        {visible.length} {visible.length === 1 ? "project" : "projects"}
      </p>
      <div className="project-grid">
        {visible.map((project) => (
          <ProjectCard
            project={project}
            key={project.id}
            index={projects.findIndex((p) => p.id === project.id)}
          />
        ))}
      </div>
    </>
  );
}
