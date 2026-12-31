export function WireframeOrbs() {
  return (
    <svg
      viewBox="0 0 640 420"
      aria-hidden="true"
      className="pointer-events-none absolute -left-8 top-6 -z-10 h-[360px] w-[540px] opacity-25 dark:opacity-30 sm:h-[400px] sm:w-[600px]"
    >
      <defs>
        <radialGradient id="orb-fade" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.65" />
          <stop offset="70%" stopColor="#0ea5e9" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Primary large geodesic sphere */}
      <g transform="translate(260, 195)" fill="none" stroke="url(#orb-fade)" strokeWidth="0.9">
        <circle r="132" />
        <ellipse rx="132" ry="44" />
        <ellipse rx="132" ry="88" />
        <ellipse rx="44" ry="132" />
        <ellipse rx="88" ry="132" />
        <ellipse rx="132" ry="62" transform="rotate(28)" />
        <ellipse rx="132" ry="62" transform="rotate(-28)" />
        <ellipse rx="132" ry="30" transform="rotate(62)" />
        <ellipse rx="132" ry="30" transform="rotate(-62)" />
      </g>

      {/* Secondary lower-left sphere */}
      <g transform="translate(150, 290)" fill="none" stroke="#10b981" strokeOpacity="0.35" strokeWidth="0.8">
        <circle r="84" />
        <ellipse rx="84" ry="28" />
        <ellipse rx="84" ry="56" />
        <ellipse rx="28" ry="84" />
        <ellipse rx="56" ry="84" />
        <ellipse rx="84" ry="38" transform="rotate(35)" />
      </g>

      {/* Small satellite sphere */}
      <g transform="translate(465, 118)" fill="none" stroke="#2dd4bf" strokeOpacity="0.45" strokeWidth="0.8">
        <circle r="44" />
        <ellipse rx="44" ry="15" />
        <ellipse rx="15" ry="44" />
        <ellipse rx="44" ry="24" transform="rotate(42)" />
        <ellipse rx="44" ry="24" transform="rotate(-42)" />
      </g>

      {/* Subtle ambient geometric dots */}
      <rect x="44" y="88" width="4" height="4" rx="1" fill="#10b981" fillOpacity="0.4" />
      <rect x="396" y="64" width="3" height="3" rx="0.5" fill="#2dd4bf" fillOpacity="0.5" />
      <rect x="520" y="290" width="4" height="4" rx="1" fill="#38bdf8" fillOpacity="0.35" />
      <rect x="92" y="370" width="3" height="3" rx="0.5" fill="#10b981" fillOpacity="0.4" />
    </svg>
  );
}
