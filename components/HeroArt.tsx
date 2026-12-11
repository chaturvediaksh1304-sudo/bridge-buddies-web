// Original decorative illustration: two clay-style buddies meeting on a bridge over a river.
const c = (token: string) => `var(--color-${token})`;

// Points on the bridge deck curve (M380 340 Q600 120 820 340) for railing posts.
const posts = [0.2, 0.35, 0.5, 0.65, 0.8].map((t) => ({ x: 380 + 440 * t, y: 340 - 440 * t * (1 - t) }));

function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-6" y="-10" width="12" height="40" rx="6" style={{ fill: c("forest-deep") }} />
      <circle cx="0" cy="-34" r="32" fill="url(#leaf)" />
      <circle cx="-10" cy="-46" r="9" fill="white" opacity="0.18" />
    </g>
  );
}

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g className="anim-drift">
      <g transform={`translate(${x} ${y}) scale(${s})`} fill="white">
        <rect x="-60" y="-14" width="120" height="34" rx="17" />
        <circle cx="-18" cy="-14" r="24" />
        <circle cx="18" cy="-8" r="18" />
      </g>
    </g>
  );
}

function Blob({ x, color, waving, flip, bob }: { x: number; color: string; waving?: boolean; flip?: boolean; bob: string }) {
  const dir = flip ? -1 : 1;
  return (
    <g transform={`translate(${x} 176)`}>
      <g className={bob}>
      <ellipse cx="0" cy="40" rx="26" ry="5" style={{ fill: c("forest-deep") }} opacity="0.35" />
      {waving && (
        <g className="anim-wave">
          <ellipse cx={28 * dir} cy="-30" rx="9" ry="20" transform={`rotate(${30 * dir} ${28 * dir} -30)`} fill={`url(#${color})`} />
        </g>
      )}
      <path d="M-30 30 C-34 -20 -20 -40 0 -40 C20 -40 34 -20 30 30 C20 40 -20 40 -30 30 Z" fill={`url(#${color})`} />
      <ellipse cx={-10 * dir} cy="-22" rx="9" ry="6" fill="white" opacity="0.45" />
      <g className="anim-blink">
        <circle cx={-2 * dir + 6 * dir} cy="-6" r="3.5" style={{ fill: c("ink") }} />
        <circle cx={10 * dir + 6 * dir} cy="-6" r="3.5" style={{ fill: c("ink") }} />
      </g>
      <path d={`M${2 * dir} 6 Q${8 * dir} 12 ${14 * dir} 6`} fill="none" strokeWidth="3" strokeLinecap="round" style={{ stroke: c("ink") }} />
      </g>
    </g>
  );
}

export default function HeroArt() {
  return (
    <svg viewBox="40 100 1060 290" preserveAspectRatio="xMidYMax slice" className="block h-[clamp(220px,30vw,460px)] w-full" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="hillBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: c("lime") }} stopOpacity="0.45" />
          <stop offset="1" style={{ stopColor: c("forest-deep") }} />
        </linearGradient>
        <linearGradient id="hillFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: c("lime") }} stopOpacity="0.8" />
          <stop offset="0.5" style={{ stopColor: c("forest") }} />
        </linearGradient>
        <radialGradient id="leaf" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" style={{ stopColor: c("lime") }} />
          <stop offset="1" style={{ stopColor: c("forest") }} />
        </radialGradient>
        <radialGradient id="sky" cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor="white" />
          <stop offset="0.35" style={{ stopColor: c("sky") }} />
          <stop offset="1" style={{ stopColor: c("sky") }} />
        </radialGradient>
        <radialGradient id="peach" cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor="white" />
          <stop offset="0.35" style={{ stopColor: c("peach") }} />
          <stop offset="1" style={{ stopColor: c("peach") }} />
        </radialGradient>
      </defs>

      <Cloud x={190} y={170} s={0.9} />
      <Cloud x={980} y={150} />
      <Cloud x={720} y={185} s={0.6} />

      <path d="M0 300 Q180 200 380 290 T780 270 T1200 250 V420 H0 Z" fill="url(#hillBack)" />
      <rect x="360" y="340" width="480" height="80" style={{ fill: c("sky") }} opacity="0.55" />
      <path d="M380 372 Q600 360 820 372" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.5" />

      <Tree x={110} y={268} s={0.9} />
      <Tree x={1060} y={248} s={1.1} />
      <Tree x={960} y={272} s={0.7} />

      {/* Bridge: shadow, deck, railing, posts */}
      <path d="M380 350 Q600 130 820 350" fill="none" strokeWidth="36" strokeLinecap="round" style={{ stroke: c("forest-deep") }} opacity="0.45" />
      <path d="M380 340 Q600 120 820 340" fill="none" strokeWidth="34" strokeLinecap="round" style={{ stroke: c("lime") }} />
      <g className="anim-shimmer">
        <path d="M392 334 Q600 128 808 334" fill="none" strokeWidth="6" strokeLinecap="round" stroke="white" opacity="0.35" />
      </g>
      <path d="M380 300 Q600 80 820 300" fill="none" strokeWidth="9" strokeLinecap="round" style={{ stroke: c("peach") }} />
      {posts.map((p) => (
        <line key={p.x} x1={p.x} y1={p.y - 14} x2={p.x} y2={p.y - 40} strokeWidth="9" strokeLinecap="round" style={{ stroke: c("peach") }} />
      ))}

      <path d="M0 330 Q180 260 410 352 L410 420 H0 Z" fill="url(#hillFront)" />
      <path d="M1200 330 Q1020 260 790 352 L790 420 H1200 Z" fill="url(#hillFront)" />
      <Tree x={250} y={330} s={0.8} />

      <Blob x={566} color="sky" bob="anim-bob" />
      <Blob x={634} color="peach" waving flip bob="anim-bob-alt" />
    </svg>
  );
}
