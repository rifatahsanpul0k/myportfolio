import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { ProjectArt } from "@/components/project-art";
import { projects } from "@/data/portfolio";
import { caseStudies, systemFlows } from "@/data/case-studies";
import { photoUrl } from "@/lib/media";
import { pageMetadata, siteUrl } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.id }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.id === slug);
  if (!project) notFound();
  return pageMetadata(project.name, project.summary, `/work/${slug}`);
}
export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.id === slug);
  if (!project) notFound();
  const extra = caseStudies[slug];
  const nextProject =
    projects[(projects.indexOf(project) + 1) % projects.length];
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.name,
    description: project.summary,
    codeRepository: project.github,
    url: new URL(`/work/${slug}`, siteUrl).toString(),
    programmingLanguage: project.stack,
  };
  return (
    <>
      <header className="case-header wrap">
        <Link href="/work" className="breadcrumb">
          <Icon name="arrow" size={15} /> All work
        </Link>
        <p className="eyebrow">
          ENGINEERING CASE STUDY / {project.label.toUpperCase()}
        </p>
        <h1>{project.name}</h1>
        <p>{project.intro}</p>
        <div className="case-actions">
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            className="button primary"
          >
            Explore the source <Icon name="external" size={17} />
          </a>
          {project.live && (
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              className="button secondary"
            >
              Visit live project <Icon name="external" size={17} />
            </a>
          )}
        </div>
      </header>
      <div className="case-cover wrap">
        <ProjectArt id={slug} />
      </div>
      <div className="case-layout wrap">
        <aside className="case-sidebar">
          <p className="eyebrow">INSIDE THIS PROJECT</p>
          <nav aria-label="Case study sections">
            <a href="#context">The context</a>
            <a href="#architecture">The architecture</a>
            <a href="#engineering">Engineering details</a>
            {!!project.challenges?.length && (
              <a href="#challenges">Challenges & decisions</a>
            )}
            {extra?.contribution && <a href="#contribution">My contribution</a>}
          </nav>
          <div className="project-tags">
            {project.stack.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </aside>
        <div className="case-content">
          <section id="context">
            <p className="eyebrow">01 / CONTEXT</p>
            <h2>
              {project.problem
                ? "The problem to solve."
                : "From model to application."}
            </h2>
            <p>{project.problem || project.summary}</p>
            {!!project.features?.length && (
              <details className="disclosure">
                <summary>
                  Explore all {project.features.length} features
                </summary>
                <ul>
                  {project.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </details>
            )}
          </section>
          <section id="architecture">
            <p className="eyebrow">02 / UNDER THE SURFACE</p>
            <h2>A connected system.</h2>
            <div className="system-flow" aria-label="Key system components">
              {systemFlows[slug]?.map((node, i) => (
                <div key={node.label}>
                  <small>0{i + 1}</small>
                  <strong>{node.label}</strong>
                  <span>{node.detail}</span>
                </div>
              ))}
            </div>
            <p className="gallery-note">
              A conceptual overview of the components documented in the project.
            </p>
            {project.architecture && (
              <dl className="architecture-list">
                {Object.entries(project.architecture).map(([key, value]) => (
                  <div key={key} style={{ display: "contents" }}>
                    <dt>{key.replaceAll("_", " ")}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
          <section id="engineering">
            <p className="eyebrow">03 / THE DETAILS MATTER</p>
            <h2>Engineering in practice.</h2>
            <ul>
              {project.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
            {slug === "heart-disease-ml" && (
              <p className="note">
                This is a machine-learning demonstration. Dataset details, model
                type, and verified evaluation metrics have not yet been
                supplied. No clinical claims or unverified accuracy figures are
                presented.
              </p>
            )}
          </section>
          {!!project.challenges?.length && (
            <section id="challenges">
              <p className="eyebrow">04 / DECISIONS THAT COUNT</p>
              <h2>Working through the hard parts.</h2>
              {project.challenges.map((challenge, i) => (
                <article className="challenge" key={challenge.challenge}>
                  <span>0{i + 1}</span>
                  <h3>{challenge.challenge}</h3>
                  <p>{challenge.solution}</p>
                </article>
              ))}
            </section>
          )}
          {extra?.contribution && (
            <section id="contribution">
              <h2>My contribution.</h2>
              <p>{extra.contribution}</p>
            </section>
          )}
          {extra?.images?.length ? (
            <section>
              <h2>Inside the interface.</h2>
              <div className="project-screenshots">
                {extra.images.map((photo) => (
                  <figure key={photo.id}>
                    <Image
                      src={photoUrl(photo)}
                      width={photo.width}
                      height={photo.height}
                      alt={photo.alt}
                      sizes="(max-width: 760px) 90vw, 750px"
                    />
                    <figcaption>{photo.title}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
          ) : null}
          {extra?.codeSnippets?.map((snippet) => (
            <section key={snippet.title}>
              <h3>{snippet.title}</h3>
              <pre className="code-snippet">
                <code>{snippet.code}</code>
              </pre>
            </section>
          ))}
          {extra &&
            (
              ["decisions", "results", "lessons", "futureImprovements"] as const
            ).map((key) =>
              extra[key]?.length ? (
                <section key={key}>
                  <h2>
                    {
                      {
                        decisions: "Design decisions.",
                        results: "Verified outcomes.",
                        lessons: "Lessons learned.",
                        futureImprovements: "What comes next.",
                      }[key]
                    }
                  </h2>
                  <ul>
                    {extra[key]?.map((value) => (
                      <li key={value}>{value}</li>
                    ))}
                  </ul>
                </section>
              ) : null,
            )}
          <Link href={`/work/${nextProject.id}`} className="case-next">
            <div>
              <p className="eyebrow">NEXT IN THE NOTEBOOK</p>
              <h3>{nextProject.name}</h3>
            </div>
            <Icon name="arrow" size={30} />
          </Link>
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
