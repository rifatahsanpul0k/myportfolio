import Link from "next/link";
import { profile } from "@/data/portfolio";
import { Icon } from "./icon";
import { CopyEmail } from "./copy-email";

export function Contact() {
  return (
    <section
      className="contact-section"
      id="contact"
      aria-labelledby="contact-title"
    >
      <div className="wrap contact-grid">
        <div>
          <p className="eyebrow">
            <span className="status-dot" /> NEXT CHAPTER
          </p>
          <h2 id="contact-title">
            Good things start
            <br />
            with a <em>conversation.</em>
          </h2>
          <p className="contact-note">{profile.availability}</p>
        </div>
        <div className="contact-details">
          <a className="email-link" href={`mailto:${profile.email}`}>
            {profile.email}
            <Icon name="external" size={24} />
          </a>
          <CopyEmail email={profile.email} />
          <div className="contact-socials">
            <a href={profile.github} target="_blank" rel="noopener noreferrer">
              GitHub <Icon name="external" size={15} />
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn <Icon name="external" size={15} />
            </a>
            <Link href="/resume">
              Résumé <Icon name="arrow" size={15} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
export function Footer() {
  return (
    <footer className="footer wrap">
      <Link href="/" className="wordmark">
        rifat<span className="wordmark-dot">.</span>pulock
      </Link>
      <p>Built with intention. Always in progress.</p>
      <span>
        {profile.location} <span className="small-star">✳</span>
      </span>
    </footer>
  );
}
