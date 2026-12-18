/**
 * Saltline Builders — brand lockup.
 * A gable roof rising above a "salt line" wave: a home at the water's edge.
 * The mark is pure SVG using currentColor, so it adapts to any surface.
 */
export default function Logo({ className = '', showType = true }) {
  return (
    <a href="#hero" className={`logo ${className}`.trim()} aria-label="Saltline Builders — home">
      <svg className="logoMark" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
        <path className="lRoof" d="M6 20 L20 8 L34 20" />
        <path
          className="lWave"
          d="M6 29 c2.4 -2.2 4.6 -2.2 7 0 s4.6 2.2 7 0 s4.6 -2.2 7 0 s4.6 2.2 7 0"
        />
      </svg>
      {showType && (
        <span className="logoType">
          <span className="logoName">Saltline</span>
          <span className="logoSub">Builders</span>
        </span>
      )}
    </a>
  );
}
