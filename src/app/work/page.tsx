import { PageHeading } from "@/components/page-heading";
import { WorkExplorer } from "@/components/work-explorer";
import { projects, strengths } from "@/data/portfolio";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "Engineering work",
  "Explore backend systems, AI-powered commerce, and interactive machine learning through detailed project case studies.",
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
        description="Real-time state, relational data, resilient payments. A closer look at the software I build and the engineering decisions inside it."
      />
      <section className="wrap work-list" aria-label="Engineering projects">
        <WorkExplorer projects={projects} />
      </section>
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
