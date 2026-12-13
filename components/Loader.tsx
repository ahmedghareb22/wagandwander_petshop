import type { CSSProperties } from "react";

export function Loader() {
  return (
    <div id="loader" role="status" aria-label="Loading Wag & Wander">
      <div className="ld-stage">
        <div className="ld-orb">
          <img className="ld-icon" alt="" src="/assets/img/logo.png" />
          <svg
            className="ld-spk"
            style={{ left: "-18%", top: "6%" }}
            viewBox="0 0 24 24"
          >
            <use href="#star" />
          </svg>
          <svg
            className="ld-spk"
            style={{
              right: "-16%",
              top: "-4%",
              animationDelay: "-.7s",
              width: "16px",
            }}
            viewBox="0 0 24 24"
          >
            <use href="#star" />
          </svg>
          <svg
            className="ld-spk"
            style={{
              right: "-12%",
              bottom: "6%",
              animationDelay: "-1.4s",
            }}
            viewBox="0 0 24 24"
          >
            <use href="#star" />
          </svg>
        </div>
        <div className="ld-word" aria-hidden="true">
          <span style={{ "--i": 0 } as CSSProperties}>Wag</span>
          <span className="amp" style={{ "--i": 1 } as CSSProperties}>
            &amp;
          </span>
          <span style={{ "--i": 2 } as CSSProperties}>Wander</span>
        </div>
        <div className="ld-trail" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <svg
              key={i}
              style={{ "--i": i } as CSSProperties}
              viewBox="0 0 24 24"
            >
              <use href="#paw" />
            </svg>
          ))}
        </div>
        <div className="ld-bar" aria-hidden="true">
          <i />
        </div>
        <div className="ld-meta" aria-hidden="true">
          <span className="ld-msg">Warming up the play area…</span>
          <span className="ld-pct">0%</span>
        </div>
      </div>
    </div>
  );
}
