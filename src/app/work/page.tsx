import { PageHeading } from "@/components/page-heading";
import { WorkExplorer } from "@/components/work-explorer";
import { projects, research, strengths } from "@/data/portfolio";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "Engineering work & research",
  "Explore backend systems, AI agents, and peer-reviewed research manuscripts.",
  "/work",
);
export default function WorkPage() {
  return (
    <>
      <PageHeading
        number="01"
        label="THE ENGINEERING NOTEBOOK"
        title="Built to solve."
        emphasis="Designed to hold up."
        description="Real-time state, AI operations, and spatial multi-omics research. A closer look at the systems I build and the papers I co-author."
      />
      <div className="wrap">
        <section
          className="content-section work-research"
          id="research"
          aria-labelledby="research-heading"
        >
          <p className="eyebrow">01 / RESEARCH & MANUSCRIPTS</p>
          <h2 id="research-heading">
            Peer-reviewed <em>in progress.</em>
          </h2>
          <div className="certification-list">
            {research.map((paper) => (
              <article className="certification" key={paper.id}>
                <span>{paper.role}</span>
                <div>
                  <h3>{paper.title}</h3>
                  <p className="research-status">{paper.status}</p>
                  <details className="disclosure">
                    <summary>Read summary</summary>
                    <p className="research-summary">{paper.summary}</p>
                  </details>
                </div>
                <span className="cert-issuer">Submitted</span>
              </article>
            ))}
          </div>
        </section>
        <section
          className="content-section work-list"
          id="projects"
          aria-label="Engineering projects"
        >
          <p className="eyebrow">02 / ENGINEERING PROJECTS</p>
          <h2>
            Selected <em>systems.</em>
          </h2>
          <WorkExplorer projects={projects} />
        </section>
      </div>
      <section className="focus-section">
        <div className="wrap">
          <p className="eyebrow">THE THREAD THROUGH THE WORK</p>
          <h2>
            Engineering, <em>with evidence.</em>
          </h2>
          <div className="focus-grid">
            {strengths.slice(0, 6).map((strength) => (
              <div key={strength.strength}>
                <h3>{strength.strength}</h3>
                <ul>
                  {strength.evidence.map((evidence) => (
                    <li key={evidence}>{evidence}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
