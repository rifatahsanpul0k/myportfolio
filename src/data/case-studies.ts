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
    kothaops: [
      { label: "Adapter Pack", detail: "OpenAPI 3.x / MCP tools" },
      { label: "Hybrid RAG", detail: "BM25 + trigram RRF" },
      { label: "Approval Gate", detail: "RBAC + CAS state lock" },
      { label: "SSRF Guard", detail: "DNS pinning + delimiters" },
    ],
  };
