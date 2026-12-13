export function SvgSprites() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: "absolute" }}
      aria-hidden="true"
    >
      <defs>
        <symbol id="paw" viewBox="0 0 24 24">
          <g fill="currentColor">
            <ellipse cx="12" cy="16.2" rx="5.2" ry="4.2" />
            <circle cx="5.4" cy="11" r="2.1" />
            <circle cx="9.4" cy="6.4" r="2.1" />
            <circle cx="14.6" cy="6.4" r="2.1" />
            <circle cx="18.6" cy="11" r="2.1" />
          </g>
        </symbol>
        <symbol id="star" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z"
          />
        </symbol>
      </defs>
    </svg>
  );
}
