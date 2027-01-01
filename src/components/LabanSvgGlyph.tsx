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
        className={`laban-paper ${heightClass} ${className}`}
        role="img"
        aria-label="拉邦舞譜垂直三線譜"
      >
        {/* 3 vertical staff lines */}
        <line x1="24" y1="6" x2="24" y2="66" stroke="currentColor" strokeWidth="1.8" />
        <line x1="60" y1="6" x2="60" y2="66" stroke="currentColor" strokeWidth="2.4" />
        <line x1="96" y1="6" x2="96" y2="66" stroke="currentColor" strokeWidth="1.8" />
        {/* Double starting barline at bottom & measure barline */}
        <line x1="20" y1="60" x2="100" y2="60" stroke="currentColor" strokeWidth="1.6" />
        <line x1="20" y1="64" x2="100" y2="64" stroke="currentColor" strokeWidth="1.6" />
        <line x1="22" y1="34" x2="98" y2="34" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 2" />
        {/* Sample step symbols */}
        <rect x="42" y="38" width="16" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="50" cy="47" r="2.2" fill="currentColor" />
        <rect x="62" y="14" width="16" height="18" fill="currentColor" />
        {/* Upward reading direction arrow */}
        <line x1="8" y1="60" x2="8" y2="12" stroke="#7c3aed" strokeWidth="2" />
        <polygon points="8,6 3,15 13,15" fill="#7c3aed" />
        <text x="102" y="22" fontSize="9" fill="#64748b" fontWeight="700">R</text>
        <text x="14" y="22" fontSize="9" fill="#64748b" fontWeight="700">L</text>
      </svg>
    );
  }

  if (svgKey === 'laban-directions') {
    return (
      <svg
        viewBox="0 0 156 56"
        className={`laban-paper ${heightClass} ${className}`}
        role="img"
        aria-label="拉邦舞譜方向幾何符號：原地、前進、向左、向右"
      >
        {/* Place (rectangle) */}
        <rect x="8" y="10" width="22" height="36" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="19" cy="28" r="2.6" fill="currentColor" />

        {/* Forward: rectangle with a top corner cut away, leaving a "chimney" */}
        <polygon
          points="42,46 42,10 53,10 53,24 64,24 64,46"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <circle cx="53" cy="35" r="2.4" fill="currentColor" />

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
        className={`laban-paper ${heightClass} ${className}`}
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

  if (svgKey === 'laban-back-diagonal') {
    return (
      <svg
        viewBox="0 0 156 56"
        className={`laban-paper ${heightClass} ${className}`}
        role="img"
        aria-label="拉邦舞譜符號：向前、向後、右前斜角、右後斜角"
      >
        <g fill="none" stroke="currentColor" strokeWidth="2.2">
          {/* Forward (top corner cut) */}
          <polygon points="10,46 10,10 21,10 21,24 32,24 32,46" />
          {/* Backward (bottom corner cut) */}
          <polygon points="48,10 70,10 70,32 59,32 59,46 48,46" />
          {/* Right forward diagonal (top edge slants up to the right) */}
          <polygon points="86,46 86,26 108,10 108,46" />
          {/* Right backward diagonal (bottom edge slants down to the right) */}
          <polygon points="124,10 146,10 146,46 124,30" />
        </g>
        <g fill="currentColor">
          <circle cx="21" cy="35" r="2.4" />
          <circle cx="59" cy="21" r="2.4" />
          <circle cx="97" cy="33" r="2.4" />
          <circle cx="135" cy="23" r="2.4" />
        </g>
      </svg>
    );
  }

  if (svgKey === 'laban-duration' || svgKey === 'laban-jump') {
    const isJump = svgKey === 'laban-jump';
    return (
      <svg
        viewBox="0 0 120 72"
        className={`laban-paper ${heightClass} ${className}`}
        role="img"
        aria-label={
          isJump
            ? '拉邦舞譜跳躍：低位支撐、中間空白、再低位支撐'
            : '拉邦舞譜時值：左欄一拍的短符號，右欄兩拍的長符號'
        }
      >
        <g stroke="currentColor" strokeWidth="1.8">
          <line x1="24" y1="4" x2="24" y2="66" />
          <line x1="60" y1="4" x2="60" y2="66" strokeWidth="2.4" />
          <line x1="96" y1="4" x2="96" y2="66" />
          <line x1="20" y1="62" x2="100" y2="62" />
          <line x1="20" y1="66" x2="100" y2="66" />
        </g>
        {isJump ? (
          <g fill="currentColor">
            <rect x="42" y="44" width="16" height="16" />
            <rect x="62" y="44" width="16" height="16" />
            <rect x="42" y="6" width="16" height="16" />
            <rect x="62" y="6" width="16" height="16" />
          </g>
        ) : (
          <g fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="42" y="43" width="16" height="16" />
            <rect x="62" y="7" width="16" height="33" />
          </g>
        )}
        {!isJump && (
          <g fill="currentColor">
            <circle cx="50" cy="51" r="2.2" />
            <circle cx="70" cy="23.5" r="2.2" />
          </g>
        )}
      </svg>
    );
  }

  if (svgKey === 'laban-columns') {
    const numbers: [number, number][] = [
      [1, 11],
      [2, 29],
      [3, 47],
      [4, 65],
      [5, 83],
    ];
    return (
      <svg
        viewBox="0 0 188 64"
        className={`laban-paper ${heightClass} ${className}`}
        role="img"
        aria-label="拉邦舞譜欄位：從中線往左右兩側依序是支撐、腿、軀幹、手臂、頭；前兩欄在線內"
      >
        <g stroke="currentColor" strokeWidth="1.8">
          <line x1="94" y1="4" x2="94" y2="60" strokeWidth="2.4" />
          <line x1="56" y1="4" x2="56" y2="60" />
          <line x1="132" y1="4" x2="132" y2="60" />
        </g>
        <g fill="currentColor" fontSize="13" fontWeight="700" textAnchor="middle">
          {numbers.flatMap(([n, offset]) =>
            [94 - offset, 94 + offset].map((x) => (
              <text key={x} x={x} y="37">
                {n}
              </text>
            )),
          )}
        </g>
      </svg>
    );
  }

  // laban-turns
  return (
    <svg
      viewBox="0 0 144 56"
      className={`laban-paper ${heightClass} ${className}`}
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
