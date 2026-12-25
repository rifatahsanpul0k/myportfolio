import type { ProjectCaseStudy } from "./models";

// Add only author-confirmed contributions, screenshots, outcomes, and reflections.
export const caseStudies: Record<string, ProjectCaseStudy> = {};
export const systemFlows: Record<string, { label: string; detail: string }[]> =
  {
    "eid-cricket-fest": [
      { label: "Next.js", detail: "Match interface" },
      { label: "Spring Boot", detail: "Authenticated API" },
      { label: "PostgreSQL", detail: "Tournament data" },
      { label: "WebSocket / STOMP", detail: "Revision-aware updates" },
    ],
    shopyonline: [
      { label: "React + Redux", detail: "Discovery & checkout" },
      { label: "Express", detail: "Application API" },
      { label: "PostgreSQL", detail: "Parameterized queries" },
      { label: "Stripe · Gemini", detail: "Payments & AI discovery" },
    ],
  };
