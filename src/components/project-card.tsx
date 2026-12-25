import Link from "next/link";
import type { Project } from "@/data/portfolio";
import { Icon } from "./icon";
import { ProjectArt } from "./project-art";
export function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  return (
    <article className="project-card">
      <div className="project-illustration" aria-hidden="true">
        <ProjectArt id={project.id} />
      </div>
      <div className="project-meta">
        <span>
          {String(index + 1).padStart(2, "0")} / {project.category[0]}
        </span>
        <span>CASE STUDY</span>
      </div>
      <h3 id={`project-${project.id}`}>{project.name}</h3>
      <p>{project.summary}</p>
      <div className="project-tags">
        {project.stack.slice(0, 4).map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      <div className="project-card-actions">
        <Link
          className="text-link"
          href={`/work/${project.id}`}
          aria-describedby={`project-${project.id}`}
        >
          Inside the project <Icon name="arrow" size={17} />
        </Link>
        {project.live && (
          <a
            className="text-link"
            href={project.live}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Live demo for ${project.name}`}
          >
            Live demo <Icon name="external" size={16} />
          </a>
        )}
      </div>
    </article>
  );
}
