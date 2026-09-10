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
  if (id === "shopyonline")
    return (
      <div className="project-art shop-art" aria-hidden="true">
        <div className="art-topline">
          <span>A SMARTER WAY TO DISCOVER</span>
          <span>02 / COMMERCE</span>
        </div>
        <div className="shop-graphic">
          <div className="shop-bag">
            <span>s.</span>
          </div>
          <div className="search-chip">
            <span>✳</span> Find something unexpected <span>↗</span>
          </div>
        </div>
        <div className="art-bottomline">
          SHOPyONLINE<span>AI + PERN ↗</span>
        </div>
      </div>
    );
  return (
    <div className="project-art ml-art" aria-hidden="true">
      <div className="art-topline">
        <span>FROM DATA TO INTERFACE</span>
        <span>03 / MACHINE LEARNING</span>
      </div>
      <svg className="pulse-art" viewBox="0 0 480 200">
        <defs>
          <pattern
            id="plotgrid"
            width="30"
            height="30"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M30 0H0v30"
              fill="none"
              stroke="currentColor"
              opacity=".13"
            />
          </pattern>
        </defs>
        <rect width="480" height="200" fill="url(#plotgrid)" />
        <path
          d="M0 109h80l18-20 22 40 28-70 31 116 35-154 38 99 25-23 22 12h181"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        />
      </svg>
      <div className="art-bottomline">
        HEART DISEASE ANALYSIS<span>ML ↗</span>
      </div>
    </div>
  );
}
