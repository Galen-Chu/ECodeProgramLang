interface LabanSvgGlyphProps {
  svgKey: string;
  size?: 'sm' | 'md' | 'tile' | 'hero' | 'block';
  className?: string;
}

export function LabanSvgGlyph({
  svgKey,
  size = 'tile',
  className = '',
}: LabanSvgGlyphProps) {
  const heightClass =
    size === 'hero'
      ? 'h-20 w-auto'
      : size === 'block'
        ? 'h-24 w-auto'
        : size === 'tile'
          ? 'h-12 w-auto'
          : size === 'sm'
            ? 'h-6 w-auto'
            : 'h-9 w-auto';

  if (svgKey === 'laban-staff') {
    return (
      <svg
        viewBox="0 0 120 72"
        className={`${heightClass} ${className}`}
        role="img"
        aria-label="拉邦舞譜垂直三線譜"
      >
        {/* 3 vertical staff lines */}
        <line x1="36" y1="6" x2="36" y2="66" stroke="currentColor" strokeWidth="1.8" />
        <line x1="60" y1="6" x2="60" y2="66" stroke="currentColor" strokeWidth="2.4" />
        <line x1="84" y1="6" x2="84" y2="66" stroke="currentColor" strokeWidth="1.8" />
        {/* Double starting barline at bottom & measure barline */}
        <line x1="32" y1="60" x2="88" y2="60" stroke="currentColor" strokeWidth="1.6" />
        <line x1="32" y1="64" x2="88" y2="64" stroke="currentColor" strokeWidth="1.6" />
        <line x1="34" y1="34" x2="86" y2="34" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 2" />
        {/* Sample step symbols */}
        <rect x="40" y="38" width="16" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="48" cy="47" r="2.2" fill="currentColor" />
        <rect x="64" y="14" width="16" height="18" fill="currentColor" />
        {/* Upward reading direction arrow */}
        <line x1="16" y1="60" x2="16" y2="12" stroke="#7c3aed" strokeWidth="2" />
        <polygon points="16,6 11,15 21,15" fill="#7c3aed" />
        <text x="94" y="22" fontSize="9" fill="#64748b" fontWeight="700">R</text>
        <text x="23" y="22" fontSize="9" fill="#64748b" fontWeight="700">L</text>
      </svg>
    );
  }

  if (svgKey === 'laban-directions') {
    return (
      <svg
        viewBox="0 0 156 56"
        className={`${heightClass} ${className}`}
        role="img"
        aria-label="拉邦舞譜方向幾何符號：原地、前進、向左、向右"
      >
        {/* Place (rectangle) */}
        <rect x="8" y="10" width="22" height="36" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="19" cy="28" r="2.6" fill="currentColor" />

        {/* Forward right-side notch shape */}
        <polygon
          points="42,10 64,10 64,34 55,46 42,46"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <circle cx="52" cy="27" r="2.4" fill="currentColor" />

        {/* Left triangle */}
        <polygon
          points="102,10 102,46 76,28"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <circle cx="93" cy="28" r="2.4" fill="currentColor" />

        {/* Right triangle */}
        <polygon
          points="118,10 118,46 144,28"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <circle cx="127" cy="28" r="2.4" fill="currentColor" />
      </svg>
    );
  }

  if (svgKey === 'laban-levels') {
    return (
      <svg
        viewBox="0 0 132 56"
        className={`${heightClass} ${className}`}
        role="img"
        aria-label="拉邦舞譜三種高度網底：高斜線、中圓點、低全黑"
      >
        <defs>
          <pattern
            id="labanHighHatch"
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" strokeWidth="2.2" />
          </pattern>
        </defs>
        {/* High (diagonal stripes) */}
        <rect x="10" y="8" width="26" height="40" fill="url(#labanHighHatch)" stroke="currentColor" strokeWidth="2" />
        {/* Middle (hollow + center dot) */}
        <rect x="53" y="8" width="26" height="40" fill="#ffffff" stroke="currentColor" strokeWidth="2" />
        <circle cx="66" cy="28" r="3.4" fill="currentColor" />
        {/* Low (solid black) */}
        <rect x="96" y="8" width="26" height="40" fill="currentColor" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }

  // laban-turns
  return (
    <svg
      viewBox="0 0 144 56"
      className={`${heightClass} ${className}`}
      role="img"
      aria-label="拉邦舞譜順時針與逆時針旋轉平行四邊形與時值長度"
    >
      {/* Clockwise turn parallelogram (slants up-right) */}
      <polygon
        points="16,46 34,10 52,10 34,46"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      {/* Counter-clockwise turn parallelogram (slants up-left) */}
      <polygon
        points="74,10 92,46 110,46 92,10"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      {/* Pin indicating quarter turn */}
      <circle cx="126" cy="28" r="4" fill="currentColor" />
      <line x1="126" y1="28" x2="138" y2="28" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}
