export function ProjectArt({ id }: { id: string }) {
  if (id === "eid-cricket-fest")
    return (
      <div className="project-art cricket-art" aria-hidden="true">
        <div className="art-topline">
          <span>THE REAL-TIME GAME</span>
          <span>01 / SYSTEMS</span>
        </div>
        <div className="cricket-orbit">
          <div className="pitch">
            <i />
            <i />
            <i />
            <span />
            <b />
            <b />
            <b />
          </div>
          <span className="orbit-dot" />
        </div>
        <span className="art-chip">WebSocket → Live state</span>
        <div className="art-bottomline">
          EID CRICKET FEST<span>ECF ↗</span>
        </div>
      </div>
    );
  if (id === "kothaops")
    return (
      <div className="project-art kothaops-art" aria-hidden="true">
        <div className="art-topline">
          <span>ZERO-UI OPERATIONS</span>
          <span>02 / AI SYSTEMS</span>
        </div>
        <div className="kothaops-graphic">
          <svg
            className="kothaops-workflow"
            viewBox="0 0 420 148"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Subtle orbital depth around the core RAG/agent node */}
            <circle
              cx="160"
              cy="68"
              r="42"
              stroke="currentColor"
              strokeOpacity="0.1"
            />
            <circle
              cx="160"
              cy="68"
              r="60"
              stroke="currentColor"
              strokeOpacity="0.06"
            />

            {/* Connectors */}
            <path
              d="M84 68h39m-5-4 5 4-5 4"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M196 68h36m-5-4 5 4-5 4"
              stroke="#a8d8ba"
              strokeOpacity="0.7"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M292 68h40m-5-4 5 4-5 4"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Node 1: Prompt / Chat */}
            <circle
              cx="56"
              cy="68"
              r="24"
              fill="#22303c"
              stroke="currentColor"
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
            <g
              transform="translate(46 58) scale(0.833)"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              <path d="M8 9h8M8 13h5" />
            </g>

            {/* Node 2: Hybrid RAG / Agent (focal node) */}
            <circle
              cx="160"
              cy="68"
              r="30"
              fill="#213530"
              stroke="#a8d8ba"
              strokeOpacity="0.75"
              strokeWidth="1.35"
            />
            <g
              transform="translate(148 56)"
              stroke="#d4f0dd"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3 3 8l9 5 9-5-9-5Z" />
              <path d="m3 13 9 5 9-5" />
              <path d="m3 17.5 9 4.5 9-4.5" opacity="0.65" />
            </g>

            {/* Node 3: Approval Gate / Shield */}
            <circle
              cx="264"
              cy="68"
              r="24"
              fill="#22303c"
              stroke="currentColor"
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
            <g
              transform="translate(254 58) scale(0.833)"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
              <path d="m9 12 2 2 4-4" stroke="#a8d8ba" />
            </g>

            {/* Node 4: API Execute */}
            <circle
              cx="364"
              cy="68"
              r="24"
              fill="#22303c"
              stroke="currentColor"
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
            <g
              transform="translate(354 58) scale(0.833)"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m7 8-4 4 4 4" />
              <path d="m17 8 4 4-4 4" />
              <path d="m14 4-4 16" opacity="0.8" />
            </g>

            {/* Subtle step labels */}
            <g
              fill="currentColor"
              fillOpacity="0.62"
              fontSize="9"
              letterSpacing="1.3"
              textAnchor="middle"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            >
              <text x="56" y="114">
                PROMPT
              </text>
              <text x="160" y="118" fill="#d4f0dd" fillOpacity="0.88">
                HYBRID RAG
              </text>
              <text x="264" y="114">
                APPROVE
              </text>
              <text x="364" y="114">
                API
              </text>
            </g>
          </svg>
        </div>
        <span className="art-chip">EN · BN · Banglish</span>
        <div className="art-bottomline">
          KOTHAOPS<span>AGENT ↗</span>
        </div>
      </div>
    );
  return null;
}
