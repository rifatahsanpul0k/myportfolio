import source from "../../information.json";
import photoData from "./photography.json";
import { places } from "./personal";
import type { TimelineEvent } from "./models";
import { parsePhotographs } from "../lib/media";

// Explicit public projection. Phone, private email, extraction notes, and missing
// data checklists are never passed to client components or published as JSON.
export const profile = {
  name: source.identity.full_name,
  displayName: source.identity.display_name,
  location: source.identity.location,
  email: source.identity.professional_email,
  github: source.identity.github_profile,
  linkedin: source.identity.linkedin,
  photo: source.identity.profile_photo as string | null,
  resume: source.identity.resume_url as string | null,
  title: source.positioning.recommended_primary_title,
  headline: source.positioning.recommended_headline,
  about: source.positioning.short_about,
  availability: source.positioning.availability,
  roles: source.positioning.target_roles,
};
export const education = source.education;
export const research = source.research;
export const certifications = source.certifications;
export const skills = [
  { name: "Languages", values: source.skills.languages },
  { name: "Backend systems", values: source.skills.backend },
  { name: "Interfaces", values: source.skills.frontend },
  { name: "Databases", values: source.skills.databases },
  { name: "Machine learning", values: source.skills.ai_ml },
  { name: "Engineering & delivery", values: source.skills.devops_and_tooling },
  { name: "Testing & quality", values: source.skills.testing_and_quality },
  { name: "AI integrations & concepts", values: source.skills.generative_ai },
];
export const projects = source.featured_projects.map((p) => ({
  id: p.id,
  name: p.name,
  category: p.category,
  label: p.portfolio_label,
  summary: p.summary,
  github: p.github,
  live: p.live_url as string | null,
  stack: p.stack,
  problem: "problem" in p ? p.problem : undefined,
  features: "features" in p ? p.features : [],
  architecture: "architecture" in p ? p.architecture : undefined,
  highlights: p.technical_highlights,
  challenges:
    "technical_challenges_for_case_study" in p
      ? p.technical_challenges_for_case_study
      : [],
  intro: p.suggested_portfolio_copy.case_study_intro,
}));
export type Project = (typeof projects)[number];
export const photographs = parsePhotographs(photoData);
export const strengths = source.engineering_strengths_supported_by_projects;
export const timeline: TimelineEvent[] = [
  {
    id: "uiu-start",
    type: "education",
    title: "A new chapter at UIU",
    date: education.start,
    description: education.degree,
    location: { name: education.location },
    links: [{ label: "Academic journey", url: "/about#academics" }],
  },
  ...[...certifications].reverse().map((cert, i) => ({
    id: `cert-${i}`,
    type: "certification" as const,
    title: cert.name,
    date: cert.issued,
    description: cert.issuer,
  })),
  {
    id: "graduation",
    type: "education",
    title: "Looking toward graduation",
    date: education.expected_graduation,
    expected: true,
    description:
      "Expected completion of my BSc in Computer Science and Engineering.",
  },
  ...places.map((p) => ({
    id: p.id,
    title: p.name,
    type: p.kind === "Lived" ? ("location" as const) : ("travel" as const),
    description: p.description,
    location: { name: p.name },
    date: p.date,
    images: p.images,
  })),
  ...projects.map((p) => ({
    id: p.id,
    type: "project" as const,
    title: p.name,
    description: p.label,
    links: [{ label: "Read the case study", url: `/work/${p.id}` }],
  })),
];
