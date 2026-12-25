import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { Icon } from "@/components/icon";
import {
  certifications,
  education,
  profile,
  research,
  skills,
} from "@/data/portfolio";
import { academicMilestones, hobbies, personalStories } from "@/data/personal";
import { dateLabel, pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "About & academics",
  "Meet Rifat Pulock: CSE undergraduate at UIU, backend engineer, photography lover, and curious explorer.",
  "/about",
);
export default function AboutPage() {
  return (
    <>
      <PageHeading
        number="03"
        label="THE PERSON BEHIND THE PROJECTS"
        title="A work in progress."
        emphasis="In the best way."
        description="Engineer, student, music lover, chess player. There is more than one way to get to know me."
      />
      <section className="about-intro wrap" aria-label="About Rifat">
        <div>
          <p>{profile.about}</p>
          <p>
            I have lived in Rangamati and later in Mayeni, Chattogram. Today, I
            study in Dhaka. Outside software, there’s photography, cricket,
            chess, singing, and exploring Bangladesh.
          </p>
          <p>
            I’m looking toward backend and software engineering, with a
            continuing interest in full-stack development and AI / ML.
          </p>
          {personalStories.map((story) => (
            <article key={story.title}>
              <h3>{story.title}</h3>
              <p>{story.body}</p>
            </article>
          ))}
          <Link className="text-link" href="/resume">
            The résumé version <Icon name="arrow" size={16} />
          </Link>
        </div>
        <div className="about-name-card">
          <Icon name="compass" size={30} />
          <span className="monogram" aria-hidden="true">
            rp.
          </span>
          <h2>{profile.name}</h2>
          <p>{profile.location} · CSE undergraduate</p>
        </div>
      </section>
      <div className="wrap">
        <section className="content-section" id="academics">
          <p className="eyebrow">01 / FOUNDATIONS & NEW DIRECTIONS</p>
          <h2>
            An education <em>in motion.</em>
          </h2>
          <div className="academic-full">
            <div>
              <span className="uiu-mark">UIU</span>
              <h3>{education.institution}</h3>
              <p>{education.degree}</p>
              <div className="academic-dates">
                {dateLabel(education.start)} —{" "}
                {dateLabel(education.expected_graduation)} (expected)
              </div>
              <p>{education.activities.join(" · ")}</p>
              <Link href="/journey" className="text-link">
                See the learning timeline <Icon name="arrow" size={16} />
              </Link>
            </div>
            <div>
              <p className="eyebrow">CONNECTING THE COURSEWORK</p>
              <ul className="coursework">
                {education.relevant_coursework.map((course) => (
                  <li key={course}>{course}</li>
                ))}
              </ul>
              {academicMilestones.map((milestone) => (
                <article key={milestone.title}>
                  <h3>{milestone.title}</h3>
                  <p>{milestone.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="content-section" id="research">
          <p className="eyebrow">02 / RESEARCH</p>
          <h2>
            Research <em>& manuscripts.</em>
          </h2>
          <div className="certification-list">
            {research.map((paper) => (
              <article className="certification" key={paper.id}>
                <span>{paper.role}</span>
                <div>
                  <h3>{paper.title}</h3>
                  <p>{paper.status}</p>
                  <p>{paper.summary}</p>
                </div>
                <span className="cert-issuer">Submitted</span>
              </article>
            ))}
          </div>
        </section>
        <section className="content-section" id="certifications">
          <p className="eyebrow">03 / LEARNING BEYOND THE CLASSROOM</p>
          <h2>
            Small steps. <em>Lasting knowledge.</em>
          </h2>
          <div className="certification-list">
            {certifications.map((cert) => (
              <article className="certification" key={cert.credential_id}>
                <span>
                  <time dateTime={cert.issued}>{dateLabel(cert.issued)}</time>
                </span>
                <div>
                  <h3>{cert.name}</h3>
                  {cert.verification_url && (
                    <a
                      className="text-link"
                      href={cert.verification_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Verify credential <Icon name="external" size={14} />
                    </a>
                  )}
                  <details className="disclosure">
                    <summary>Credential details</summary>
                    <p>Credential ID: {cert.credential_id}</p>
                  </details>
                </div>
                <span className="cert-issuer">{cert.issuer}</span>
              </article>
            ))}
          </div>
        </section>
        <section className="content-section" id="skills">
          <p className="eyebrow">04 / THE WORKING TOOLKIT</p>
          <h2>
            Tools with <em>a purpose.</em>
          </h2>
          <p className="section-lead">
            The technologies behind the work and the concepts I&apos;m exploring.
          </p>
          <div className="skills-grid">
            {skills.map((group) => (
              <details className="skill-group disclosure" key={group.name}>
                <summary>{group.name}</summary>
                <p>{group.values.join(" · ")}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="content-section" id="interests">
          <p className="eyebrow">05 / LIFE BEYOND THE SCREEN</p>
          <h2>
            Different interests.
            <br />
            <em>The same curiosity.</em>
          </h2>
          <div className="interest-grid">
            {hobbies.map((hobby) => (
              <article className="interest-card" key={hobby.id} id={hobby.id}>
                <Icon name={hobby.icon} size={32} />
                <h3>{hobby.title}</h3>
                <p>{hobby.description}</p>
                {hobby.story && <p>{hobby.story}</p>}
                {hobby.links?.map((link) => (
                  <Link className="text-link" href={link.url} key={link.url}>
                    {link.label}
                    <Icon name="arrow" size={14} />
                  </Link>
                ))}
              </article>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
