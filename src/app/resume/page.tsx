import { PageHeading } from "@/components/page-heading";
import { PrintButton } from "@/components/print-button";
import { Icon } from "@/components/icon";
import {
  certifications,
  education,
  profile,
  projects,
  research,
  skills,
} from "@/data/portfolio";
import { dateLabel, pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "Résumé",
  "Education, engineering projects, technical skills, and certifications for Md. Rifat Ahasan Pulock.",
  "/resume",
);
export default function ResumePage() {
  return (
    <>
      <PageHeading
        number="05"
        label="THE CONCISE EDITION"
        title="The story,"
        emphasis="at a glance."
        description="Engineering work, research, education, and certifications."
      />
      <div className="wrap resume-wrap">
        <div className="resume-actions">
          <a
            className="button primary"
            href={profile.resume || "/resume.pdf"}
            download="Rifat-Pulock-Resume.pdf"
          >
            Download PDF <Icon name="download" size={17} />
          </a>
          <PrintButton />
        </div>
        {profile.resume && (
          <p className="resume-caption">Résumé provided by Rifat Pulock.</p>
        )}
        <article className="resume-sheet">
          <header>
            <h2>{profile.name}</h2>
            <p>
              {profile.title} · CSE undergraduate · {profile.location}
            </p>
            <div className="resume-contact">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <a href={profile.github}>GitHub</a>
              <a href={profile.linkedin}>LinkedIn</a>
            </div>
            <p>{profile.about}</p>
          </header>
          <section>
            <h2>Education</h2>
            <h3>{education.institution}</h3>
            <p>
              {education.degree}
              <br />
              {dateLabel(education.start)} —{" "}
              {dateLabel(education.expected_graduation)} (expected)
            </p>
            <p>
              Relevant coursework: {education.relevant_coursework.join(", ")}
            </p>
          </section>
          <section>
            <h2>Research</h2>
            {research.map((paper) => (
              <article key={paper.id}>
                <h3>{paper.title}</h3>
                <p>
                  <strong>{paper.role}</strong> · {paper.status}
                </p>
                <p>{paper.summary}</p>
              </article>
            ))}
          </section>
          <section>
            <h2>Selected engineering projects</h2>
            {projects.map((project) => (
              <article key={project.id}>
                <h3>{project.name}</h3>
                <p>{project.summary}</p>
                <ul>
                  {project.highlights.slice(0, 3).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <a href={project.github} className="text-link">
                  Source repository <Icon name="external" size={13} />
                </a>
              </article>
            ))}
          </section>
          <section>
            <h2>Technical skills</h2>
            {skills
              .filter(
                (group) =>
                  !["AI integrations & concepts", "Testing & quality"].includes(
                    group.name,
                  ),
              )
              .map((group) => (
                <p key={group.name}>
                  <strong>{group.name}:</strong> {group.values.join(", ")}
                </p>
              ))}
          </section>
          <section>
            <h2>Certifications</h2>
            {certifications.map((cert) => (
              <p key={cert.credential_id}>
                <strong>{cert.name}</strong>
                <br />
                {cert.issuer} · {dateLabel(cert.issued)}
                <br />
                Credential: {cert.credential_id}
                {cert.verification_url && (
                  <>
                    {" · "}
                    <a
                      href={cert.verification_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link"
                    >
                      Verify credential <Icon name="external" size={13} />
                    </a>
                  </>
                )}
              </p>
            ))}
          </section>
        </article>
      </div>
    </>
  );
}
