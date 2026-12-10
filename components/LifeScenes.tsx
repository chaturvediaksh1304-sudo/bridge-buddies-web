// Original illustrations: blob buddies (same style as HeroArt) doing everyday things together.
const c = (token: string) => `var(--color-${token})`;

function Buddy({ x, y, color, flip, arm, alt }: { x: number; y: number; color: string; flip?: boolean; arm?: "wave" | "point"; alt?: boolean }) {
  const d = flip ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="40" rx="26" ry="5" style={{ fill: c("ink") }} opacity="0.15" />
      <g className={alt ? "anim-bob-alt" : "anim-bob"}>
      {arm === "wave" && <g className="anim-wave"><ellipse cx={30 * d} cy="-28" rx="8" ry="18" transform={`rotate(${30 * d} ${30 * d} -28)`} style={{ fill: c(color) }} /></g>}
      {arm === "point" && <ellipse cx={36 * d} cy="8" rx="18" ry="7" transform={`rotate(${15 * d} ${36 * d} 8)`} style={{ fill: c(color) }} />}
      <path d="M-30 30 C-34 -20 -20 -40 0 -40 C20 -40 34 -20 30 30 C20 40 -20 40 -30 30 Z" style={{ fill: c(color) }} />
      <ellipse cx={-10 * d} cy="-22" rx="9" ry="6" fill="white" opacity="0.5" />
      <g className="anim-blink">
        <circle cx={4 * d} cy="-6" r="3.5" style={{ fill: c("ink") }} />
        <circle cx={16 * d} cy="-6" r="3.5" style={{ fill: c("ink") }} />
      </g>
      <path d={`M${2 * d} 6 Q${8 * d} 12 ${14 * d} 6`} fill="none" strokeWidth="3" strokeLinecap="round" style={{ stroke: c("ink") }} />
      </g>
    </g>
  );
}

function Bubble({ x, y, text, tailLeft, delay = "0s" }: { x: number; y: number; text: string; tailLeft?: boolean; delay?: string }) {
  const tx = tailLeft ? -14 : 14;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="anim-pop" style={{ ["--delay" as string]: delay } as React.CSSProperties}>
      <rect x="-30" y="-20" width="60" height="36" rx="18" fill="white" />
      <path d={`M${tx - 6} 14 L${tx} 28 L${tx + 6} 14 Z`} fill="white" />
      <text y="5" textAnchor="middle" fontSize="18" fontWeight="700" style={{ fill: c("ink") }}>{text}</text>
      </g>
    </g>
  );
}

function Coffee() {
  return (
    <svg viewBox="0 0 400 300" className="h-auto w-full" role="img" aria-label="Two buddies chatting over steaming coffee at a small café table">
      <rect width="400" height="300" style={{ fill: c("paper") }} />
      <rect x="40" y="40" width="90" height="70" rx="10" style={{ fill: c("sky") }} opacity="0.4" />
      <line x1="85" y1="40" x2="85" y2="110" stroke="white" strokeWidth="4" />
      <Buddy x={120} y={190} color="sky" />
      <Buddy x={280} y={190} color="peach" flip alt />
      <rect x="140" y="200" width="120" height="12" rx="6" style={{ fill: c("forest-deep") }} />
      <rect x="194" y="212" width="12" height="60" style={{ fill: c("forest-deep") }} />
      <rect x="160" y="182" width="20" height="18" rx="4" fill="white" />
      <rect x="220" y="182" width="20" height="18" rx="4" fill="white" />
      <g className="anim-steam"><path d="M166 174 q4 -8 0 -14 M234 174 q4 -8 0 -14" fill="none" strokeWidth="2.5" strokeLinecap="round" style={{ stroke: c("muted") }} opacity="0.6" /></g>
      <Bubble x={100} y={110} text="hi!" />
      <Bubble x={300} y={110} text="☕" tailLeft delay="2.4s" />
    </svg>
  );
}

function Study() {
  return (
    <svg viewBox="0 0 400 300" className="h-auto w-full" role="img" aria-label="Two buddies side by side at a library desk, one pointing at an open book">
      <rect width="400" height="300" style={{ fill: c("sky") }} opacity="0.35" />
      <rect x="30" y="30" width="110" height="80" rx="6" fill="white" opacity="0.6" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={40 + i * 20} y="48" width="12" height="52" rx="2" style={{ fill: c(i % 2 ? "peach" : "forest") }} />
      ))}
      <Buddy x={140} y={180} color="lime" arm="point" />
      <Buddy x={250} y={180} color="peach" flip alt />
      <rect x="40" y="215" width="320" height="14" rx="7" style={{ fill: c("forest-deep") }} />
      <path d="M170 213 L195 200 L220 213 L245 200 L245 210 L220 215 L195 210 Z" fill="white" />
      <line x1="330" y1="215" x2="330" y2="160" strokeWidth="4" style={{ stroke: c("ink") }} />
      <path d="M312 165 L330 140 L348 165 Z" style={{ fill: c("lime") }} />
      <Bubble x={120} y={100} text="💡" />
      <Bubble x={270} y={100} text="oh!" tailLeft delay="2.4s" />
    </svg>
  );
}

function Walk() {
  return (
    <svg viewBox="0 0 400 300" className="h-auto w-full" role="img" aria-label="Two buddies walking along a campus path past trees, one waving">
      <rect width="400" height="300" style={{ fill: c("lime") }} opacity="0.3" />
      <path d="M150 140 V70 L200 45 L250 70 V140 Z" fill="white" opacity="0.7" />
      <rect x="185" y="100" width="30" height="40" rx="15" style={{ fill: c("sky") }} opacity="0.6" />
      {[50, 345].map((tx) => (
        <g key={tx}>
          <rect x={tx - 5} y="120" width="10" height="40" rx="5" style={{ fill: c("forest-deep") }} />
          <circle cx={tx} cy="110" r="28" style={{ fill: c("forest") }} />
        </g>
      ))}
      <path d="M0 300 Q200 190 400 300 Z" style={{ fill: c("paper") }} />
      <Buddy x={160} y={220} color="sky" arm="wave" flip />
      <Buddy x={240} y={220} color="peach" flip alt />
      <Bubble x={120} y={130} text="👋" />
      <Bubble x={280} y={130} text="hey!" tailLeft delay="2.4s" />
    </svg>
  );
}

const scenes = [
  { Art: Coffee, caption: "Coffee after class" },
  { Art: Study, caption: "Study session" },
  { Art: Walk, caption: "Walk across campus" },
];

export default function LifeScenes() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-20 md:px-6">
        <h2 className="display text-center text-5xl text-ink md:text-7xl">Real moments, not just matches</h2>
        <p className="mx-auto mt-4 max-w-xl text-center text-muted">
          Bridge Buddies is about the coffee, the study nights and the walks that come after you say hi.
        </p>
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {scenes.map(({ Art, caption }) => (
            <figure key={caption}>
              <div className="overflow-hidden rounded-[2rem] border border-line">
                <Art />
              </div>
              <figcaption className="mt-3 text-center font-medium text-ink">{caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
