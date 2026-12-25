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
  return null;
}
