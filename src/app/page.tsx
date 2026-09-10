import Link from "next/link";
import { Icon } from "@/components/icon";
import { Landscape } from "@/components/landscape";
import { ProjectCard } from "@/components/project-card";
import { HomeChapter } from "@/components/home-chapter";
import { education, profile, projects } from "@/data/portfolio";
import { hobbies, places } from "@/data/personal";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "Rifat Pulock — Engineering, curiosity & everything in between",
  "Backend engineer, CSE student, and curious person exploring software and life in Bangladesh.",
  "/",
);
export default function Home() {
  return (
    <div className="home-page">
      <section className="hero wrap" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <p className="eyebrow hero-intro">
            <span className="status-dot" /> HELLO, I’M RIFAT PULOCK
          </p>
          <h1 id="hero-heading">
            An engineer.
            <br />
            An explorer.
            <br />
            <em>Always curious.</em>
          </h1>
          <p className="hero-description">
            I build reliable systems, study how things work,
            <br className="desktop-break" /> and find a little wonder beyond the
            screen.
          </p>
          <div className="hero-actions">
            <Link href="/work" className="button primary">
              Explore my work <Icon name="arrow" size={18} />
            </Link>
            <Link href="/journey" className="text-link">
              Get to know me <Icon name="arrow" size={17} />
            </Link>
          </div>
          <div className="hero-footnote">
            <Icon name="location" size={16} />
            <span>Based in {profile.location}</span>
            <span className="footnote-divider" /> <span>CSE @ UIU</span>
          </div>
        </div>
        <div className="hero-journal">
          <div className="journal-header">
            <span>FIELD NOTES / 001</span>
            <Icon name="compass" size={21} />
          </div>
          <div className="journal-landscape">
            <Landscape />
            <div className="journal-overprint">
              A curious life,
              <br />
              <em>in the making.</em>
            </div>
            <span className="journal-coordinate">
              BANGLADESH · HOME & BEYOND
            </span>
          </div>
          <div className="journal-caption">
            <span>Somewhere between code & the outdoors.</span>
            <span className="small-star">✳</span>
          </div>
          <span className="illustration-label">
            An illustrated ode to exploration
          </span>
          <div className="journal-stamp">
            BUILD.
            <br />
            LEARN.
            <br />
            EXPLORE.<span>↗</span>
          </div>
        </div>
      </section>
      <div className="identity-strip">
        <div className="wrap">
          <span>BACKEND ENGINEER</span>
          <i>✳</i>
          <span>CSE STUDENT</span>
          <i>✳</i>
          <span>PHOTOGRAPHY LOVER</span>
          <i>✳</i>
          <span>EXPLORING BANGLADESH</span>
          <i>✳</i>
          <span>WORK IN PROGRESS</span>
        </div>
      </div>
      <div className="home-chapters-intro wrap">
        <p className="eyebrow">TAKE A CLOSER LOOK</p>
        <p>Choose a chapter to explore.</p>
      </div>
      <HomeChapter
        id="home-work"
        number="01"
        title="Work & projects"
        description="Backend systems, full stack, and machine learning."
      >
        <section className="section wrap" aria-labelledby="work-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">01 / THINGS I BUILD</p>
              <h2 id="work-heading">
                Thoughtful systems.
                <br />
                <em>Real-world problems.</em>
              </h2>
            </div>
            <div className="section-heading-aside">
              <p>
                From live cricket scores to intelligent discovery.
                <br />A few projects that show how I think.
              </p>
              <Link href="/work" className="text-link">
                All engineering work <Icon name="arrow" size={17} />
              </Link>
            </div>
          </div>
          <div className="project-grid">
            {projects.slice(0, 2).map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
          <Link href="/work/heart-disease-ml" className="project-inline">
            <span className="inline-number">03</span>
            <div>
              <span className="eyebrow">MACHINE LEARNING</span>
              <h3>Heart Disease Prediction & Analysis</h3>
            </div>
            <span className="inline-description">
              From a trained model to an interactive application.
            </span>
            <Icon name="external" size={26} />
          </Link>
        </section>
      </HomeChapter>
      <HomeChapter
        id="home-background"
        number="02"
        title="Background & education"
        description="Places I’ve lived, explored, and learned along the way."
      >
        <section className="journey-preview" aria-labelledby="journey-heading">
          <div className="wrap journey-preview-grid">
            <div>
              <p className="eyebrow">02 / PLACES & CHAPTERS</p>
              <h2 id="journey-heading">
                A life shaped
                <br />
                by <em>the journey.</em>
              </h2>
              <p>
                Rangamati. Mayeni. A university chapter in Dhaka. Places lived
                in, places explored, and new things learned along the way.
              </p>
              <Link href="/journey" className="button light">
                Follow my story <Icon name="arrow" size={18} />
              </Link>
            </div>
            <div className="journey-route">
              <div className="route-heading">
                <span>MY BANGLADESH NOTEBOOK</span>
                <Icon name="compass" size={20} />
              </div>
              {places.map((place, i) => (
                <Link
                  className="route-stop"
                  href={`/journey#${place.id}`}
                  key={place.id}
                >
                  <span className="route-node">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <span>
                      {place.kind === "Lived"
                        ? "A PLACE CALLED HOME"
                        : "A PLACE EXPLORED"}
                    </span>
                    <h3>{place.name}</h3>
                  </div>
                  <Icon name="external" size={20} />
                </Link>
              ))}
              <p className="route-caption">
                Chapters, not a route to scale. There’s more to the story.
              </p>
            </div>
          </div>
        </section>
        <section className="section wrap learning-preview">
          <div>
            <p className="eyebrow">03 / ALWAYS A STUDENT</p>
            <h2>
              Building knowledge.
              <br />
              <em>Connecting the dots.</em>
            </h2>
            <p className="section-lead">
              Computer science gives me the foundations. Projects give me
              somewhere to put them to work.
            </p>
            <Link href="/about#academics" className="text-link">
              My academic journey <Icon name="arrow" size={17} />
            </Link>
          </div>
          <div className="academic-preview-card">
            <div className="academic-top">
              <span className="uiu-mark">UIU</span>
              <span className="tag">2023 — EXPECTED 2027</span>
            </div>
            <h3>{education.institution}</h3>
            <p>{education.degree}</p>
            <div className="academic-bottom">
              <div>
                <span className="eyebrow">CURRENT CGPA</span>
                <strong>{education.cgpa}</strong>
              </div>
              <div>
                <span className="eyebrow">EXPLORING</span>
                <strong>Systems + AI / ML</strong>
              </div>
            </div>
          </div>
        </section>
      </HomeChapter>
      <HomeChapter
        id="home-interests"
        number="03"
        title="Life & interests"
        description="Photography, music, singing, chess, and cricket."
      >
        <section className="life-section">
          <div className="wrap">
            <div className="section-heading">
              <div>
                <p className="eyebrow">04 / BEYOND THE KEYBOARD</p>
                <h2>
                  A little more <em>human.</em>
                </h2>
              </div>
              <Link href="/about#interests" className="text-link">
                The other sides of me <Icon name="arrow" size={17} />
              </Link>
            </div>
            <div className="life-grid">
              <Link className="photo-teaser" href="/photography">
                <div className="viewfinder">
                  <i />
                  <i />
                  <i />
                  <i />
                  <Icon name="camera" size={43} />
                  <span>A DIFFERENT WAY OF SEEING</span>
                </div>
                <div>
                  <h3>
                    Through my lens <Icon name="external" />
                  </h3>
                  <p>A photography journal, waiting for its first frame.</p>
                </div>
              </Link>
              <div className="music-teaser">
                <p className="eyebrow">
                  <Icon name="music" size={16} /> IN GOOD COMPANY
                </p>
                <h3>
                  Kaavish.
                  <br />
                  <em>Atif Aslam.</em>
                </h3>
                <div className="music-bars" aria-hidden="true">
                  {Array.from({ length: 28 }, (_, i) => (
                    <i
                      key={i}
                      style={{ height: `${12 + ((i * 17) % 37)}px` }}
                    />
                  ))}
                </div>
                <p>Music I love. And sometimes, I sing.</p>
              </div>
              <div className="small-interests">
                {hobbies
                  .filter((h) => ["chess", "cricket"].includes(h.id))
                  .map((hobby) => (
                    <Link key={hobby.id} href={`/about#${hobby.id}`}>
                      <Icon name={hobby.icon} size={30} />
                      <div>
                        <h3>{hobby.title}</h3>
                        <p>
                          {hobby.id === "chess"
                            ? "A different kind of thinking."
                            : "For the love of the game."}
                        </p>
                      </div>
                      <Icon name="external" size={18} />
                    </Link>
                  ))}
              </div>
            </div>
          </div>
        </section>
      </HomeChapter>
    </div>
  );
}
