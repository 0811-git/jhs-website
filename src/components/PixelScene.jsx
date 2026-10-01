export default function PixelScene() {
  const towers = [
    { x: 40, y: 255, w: 80, h: 130 },
    { x: 150, y: 190, w: 80, h: 195 },
    { x: 252, y: 125, w: 94, h: 260 },
    { x: 376, y: 215, w: 72, h: 170 },
    { x: 478, y: 280, w: 60, h: 105 },
  ];
  return (
    <svg
      viewBox="0 0 600 430"
      className="pixel-scene"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <defs>
        <pattern
          id="floor-grid"
          width="28"
          height="28"
          patternUnits="userSpaceOnUse"
        >
          <path d="M28 0H0V28" fill="none" stroke="#183c32" strokeWidth="1" />
        </pattern>
      </defs>
      <path d="M0 330L300 240L600 330V430H0Z" fill="url(#floor-grid)" />
      <g className="pixel-stars" fill="#b5ff69">
        <rect x="66" y="92" width="6" height="6" />
        <rect x="486" y="115" width="4" height="4" />
        <path d="M433 47h6v12h12v6h-12v12h-6V65h-12v-6h12Z" />
        <rect x="124" y="136" width="4" height="4" />
      </g>
      <g>
        {towers.map((t, i) => (
          <g key={i} className={`tower tower-${i}`}>
            <path d={`M${t.x} ${t.y}l20 -16h${t.w}l-20 16Z`} fill="#377953" />
            <rect
              x={t.x}
              y={t.y}
              width={t.w}
              height={t.h}
              fill={i === 2 ? "#172e27" : "#10251f"}
              stroke="#5a9169"
            />
            <path
              d={`M${t.x + t.w} ${t.y}l20 -16v${t.h}l-20 16Z`}
              fill="#0b1815"
              stroke="#376244"
            />
            {Array.from({ length: Math.floor(t.h / 26) }, (_, r) =>
              Array.from({ length: Math.floor(t.w / 22) }, (_, c) => (
                <rect
                  key={`${r}-${c}`}
                  x={t.x + 10 + c * 22}
                  y={t.y + 15 + r * 26}
                  width="9"
                  height="12"
                  fill={
                    (r + c + i) % 3 === 0
                      ? "#b6ff6a"
                      : (r + c) % 2 === 0
                        ? "#47724f"
                        : "#233b2d"
                  }
                  className={(r + c) % 4 === 0 ? "window-blink" : ""}
                />
              )),
            )}
            {i === 2 && (
              <>
                <path
                  d="M299 125V75h20V65"
                  fill="none"
                  stroke="#b6ff6a"
                  strokeWidth="3"
                />
                <rect
                  x="309"
                  y="53"
                  width="20"
                  height="14"
                  fill="#c6ff94"
                  className="beacon"
                />
                <rect x="261" y="343" width="77" height="23" fill="#b6ff6a" />
                <text
                  x="299"
                  y="359"
                  textAnchor="middle"
                  fill="#0b1710"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  PX_001
                </text>
              </>
            )}
          </g>
        ))}
      </g>
      <g className="pixel-drone">
        <path d="M379 131h12v-8h38v8h12v12h-12v8h-38v-8h-12Z" fill="#b897ff" />
        <rect x="401" y="132" width="18" height="8" fill="#191827" />
        <path
          d="M369 118h18m-9-6v12m57-6h18m-9-6v12"
          stroke="#d6c4ff"
          strokeWidth="4"
        />
        <rect x="399" y="158" width="4" height="4" fill="#b6ff6a" />
      </g>
      <path
        className="signal-line"
        d="M55 402h92v-12h104v12h106v-12h152"
        fill="none"
        stroke="#b6ff6a"
        strokeWidth="2"
        strokeDasharray="7 12"
      />
      <g fill="#92b98b">
        <rect x="63" y="409" width="5" height="5" />
        <rect x="522" y="377" width="5" height="5" />
        <rect x="142" y="365" width="9" height="9" />
      </g>
    </svg>
  );
}
