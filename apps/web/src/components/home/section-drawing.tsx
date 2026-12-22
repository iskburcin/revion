/**
 * Hero drawing (ZARF brief §6.1, §6.4, §8): a schematic building section in the
 * technical-drawing style, from the source (a pump in the basement) up to the
 * rooms. Four numbered callouts match the HTML legend next to it, so the drawing
 * carries no text of its own and stays translatable. Not to scale.
 *
 * Structure uses `currentColor` (ink); isolation elements use the accent, so it
 * follows light/dark mode without extra rules. No animation.
 */

export const SECTION_LEGEND = ['base', 'pipe', 'wall', 'floor'] as const;
export type SectionLegendKey = (typeof SECTION_LEGEND)[number];

function Callout({ n, x, y, toX, toY }: { n: number; x: number; y: number; toX: number; toY: number }) {
  return (
    <g>
      <line x1={x} y1={y} x2={toX} y2={toY} className="stroke-accent" strokeWidth="1" />
      <circle cx={toX} cy={toY} r="2.5" className="fill-accent" />
      <circle cx={x} cy={y} r="12" className="fill-bg stroke-accent" strokeWidth="1.5" />
      <text x={x} y={y + 4.5} textAnchor="middle" className="fill-accent" fontSize="13" fontWeight="600">
        {n}
      </text>
    </g>
  );
}

/** A spring drawn as a zigzag between y1 and y2. */
function Spring({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  const turns = 5;
  const step = (y2 - y1) / (turns * 2);
  const points = [`${x},${y1}`];
  for (let i = 1; i < turns * 2; i++) points.push(`${x + (i % 2 ? 7 : -7)},${y1 + step * i}`);
  points.push(`${x},${y2}`);
  return <polyline points={points.join(' ')} fill="none" className="stroke-accent" strokeWidth="1.5" strokeLinejoin="round" />;
}

export function SectionDrawing({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 520 440" role="img" aria-label={label} className="h-auto w-full text-ink">
      <defs>
        <pattern id="home-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeWidth="1" opacity="0.35" />
        </pattern>
        <pattern id="home-wool" width="10" height="8" patternUnits="userSpaceOnUse">
          <path d="M0 4 q2.5 -4 5 0 t5 0" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.45" />
        </pattern>
      </defs>

      {/* Ground below the basement */}
      <rect x="0" y="424" width="520" height="16" fill="url(#home-hatch)" />

      {/* Structure: walls and slabs (concrete hatch) */}
      <g stroke="currentColor" strokeWidth="1.5" fill="url(#home-hatch)">
        <rect x="30" y="30" width="460" height="12" />
        <rect x="30" y="160" width="460" height="14" />
        <rect x="30" y="290" width="460" height="14" />
        <rect x="30" y="410" width="460" height="14" />
        <rect x="30" y="42" width="12" height="368" />
        <rect x="478" y="42" width="12" height="368" />
      </g>

      {/* 4: floating floor on the upper slab (resilient layer + screed, edge strips) */}
      <line x1="44" y1="156" x2="476" y2="156" className="stroke-accent" strokeWidth="2" strokeDasharray="5 3" />
      <rect x="48" y="140" width="424" height="13" fill="none" stroke="currentColor" strokeWidth="1.25" />
      <line x1="45" y1="138" x2="45" y2="158" className="stroke-accent" strokeWidth="2" />
      <line x1="475" y1="138" x2="475" y2="158" className="stroke-accent" strokeWidth="2" />
      {/* footstep impact */}
      <g stroke="currentColor" strokeWidth="1.25" fill="none" opacity="0.7">
        <line x1="150" y1="92" x2="150" y2="130" />
        <polyline points="144,123 150,131 156,123" />
      </g>

      {/* 3: mass-spring-mass wall between two rooms of the middle floor */}
      <g stroke="currentColor" strokeWidth="1.25">
        <rect x="250" y="176" width="6" height="112" fill="currentColor" opacity="0.85" />
        <rect x="282" y="176" width="6" height="112" fill="currentColor" opacity="0.85" />
      </g>
      <rect x="258" y="178" width="22" height="108" fill="url(#home-wool)" />
      <line x1="248" y1="175" x2="290" y2="175" className="stroke-accent" strokeWidth="2" />
      <line x1="248" y1="289" x2="290" y2="289" className="stroke-accent" strokeWidth="2" />
      {/* airborne sound on one side, weaker on the other */}
      <g fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M200 214 q10 18 0 36" opacity="0.75" />
        <path d="M212 206 q14 26 0 52" opacity="0.6" />
        <path d="M224 198 q18 34 0 68" opacity="0.45" />
        <path d="M300 222 q7 10 0 20" opacity="0.25" />
      </g>

      {/* 1: pump on an inertia base with spring isolators */}
      <g stroke="currentColor" strokeWidth="1.5">
        <rect x="104" y="336" width="86" height="40" fill="none" />
        <circle cx="132" cy="356" r="12" fill="none" />
        <rect x="92" y="378" width="110" height="12" fill="url(#home-hatch)" />
      </g>
      <Spring x={104} y1={390} y2={410} />
      <Spring x={190} y1={390} y2={410} />

      {/* 2: pipe with a flexible connector, rising through a resilient sleeve */}
      <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <line x1="190" y1="350" x2="206" y2="350" />
        <line x1="226" y1="350" x2="360" y2="350" />
        <line x1="360" y1="350" x2="360" y2="196" />
      </g>
      <polyline points="206,350 209,345 213,355 217,345 221,355 226,350" fill="none" className="stroke-accent" strokeWidth="2" />
      <rect x="352" y="288" width="16" height="18" fill="none" className="stroke-accent" strokeWidth="2" />
      {/* resilient hanger on the riser */}
      <line x1="360" y1="240" x2="420" y2="240" stroke="currentColor" strokeWidth="1" />
      <Spring x={420} y1={176} y2={238} />

      <Callout n={1} x={60} y={330} toX={104} toY={400} />
      <Callout n={2} x={430} y={330} toX={368} toY={297} />
      <Callout n={3} x={330} y={200} toX={284} toY={232} />
      <Callout n={4} x={410} y={100} toX={400} toY={147} />
    </svg>
  );
}
