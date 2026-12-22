import type { ReactNode } from 'react';

/**
 * Building blocks of the technical-drawing style (ADR-0022, ADR-0025). Structure and mass
 * use `currentColor` (ink), isolation elements use the accent, so a drawing follows
 * light/dark mode without extra rules. Nothing here is animated or to scale.
 */

export interface CalloutPoint {
  /** Number bubble. */
  readonly at: readonly [number, number];
  /** Where the leader line ends. */
  readonly to: readonly [number, number];
}

/** Numbered bubble with a leader line; the number refers to the HTML legend. */
export function Callout({ n, at, to, r = 13, fontSize = 15 }: CalloutPoint & { n: number; r?: number; fontSize?: number }) {
  const [x, y] = at;
  return (
    <g>
      <line x1={x} y1={y} x2={to[0]} y2={to[1]} className="stroke-accent" strokeWidth="1" />
      <circle cx={to[0]} cy={to[1]} r="2.5" className="fill-accent" />
      <circle cx={x} cy={y} r={r} className="fill-bg stroke-accent" strokeWidth="1.5" />
      <text x={x} y={y + fontSize * 0.35} textAnchor="middle" className="fill-accent" fontSize={fontSize} fontWeight="600">
        {n}
      </text>
    </g>
  );
}

/** A spring drawn as a zigzag between y1 and y2. */
export function Spring({ x, y1, y2, turns = 5, width = 7 }: { x: number; y1: number; y2: number; turns?: number; width?: number }) {
  const step = (y2 - y1) / (turns * 2);
  const points = [`${x},${y1}`];
  for (let i = 1; i < turns * 2; i++) points.push(`${x + (i % 2 ? width : -width)},${y1 + step * i}`);
  points.push(`${x},${y2}`);
  return <polyline points={points.join(' ')} fill="none" className="stroke-accent" strokeWidth="1.5" strokeLinejoin="round" />;
}

/** Fill and marker references of one drawing instance (ids must be unique per page). */
export interface Fills {
  readonly hatch: string;
  readonly wool: string;
  readonly screed: string;
  readonly resilient: string;
  readonly arrow: string;
  readonly arrowAccent: string;
}

const FILL_KEYS = ['hatch', 'wool', 'screed', 'resilient', 'arrow', 'arrowAccent'] as const;

export function fills(id: string): Fills {
  return Object.fromEntries(FILL_KEYS.map((key) => [key, `url(#${id}-${key})`])) as unknown as Fills;
}

export function DrawingDefs({ id }: { id: string }) {
  return (
    <defs>
      {/* concrete / masonry */}
      <pattern id={`${id}-hatch`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeWidth="1" opacity="0.4" />
      </pattern>
      {/* mineral wool */}
      <pattern id={`${id}-wool`} width="10" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 4 q2.5 -4 5 0 t5 0" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.55" />
      </pattern>
      {/* screed */}
      <pattern id={`${id}-screed`} width="12" height="12" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="0.9" fill="currentColor" opacity="0.5" />
        <circle cx="9" cy="8" r="0.9" fill="currentColor" opacity="0.5" />
      </pattern>
      {/* resilient layer */}
      <pattern id={`${id}-resilient`} width="8" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 8 L4 0 L8 8" fill="none" className="stroke-accent" strokeWidth="1.2" />
      </pattern>
      {(['arrow', 'arrowAccent'] as const).map((key) => (
        <marker key={key} id={`${id}-${key}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path
            d="M1 1 L9 5 L1 9"
            fill="none"
            strokeWidth="1.8"
            className={key === 'arrowAccent' ? 'stroke-accent' : undefined}
            stroke={key === 'arrow' ? 'currentColor' : undefined}
          />
        </marker>
      ))}
    </defs>
  );
}

/** Concrete or masonry in section. */
export function Solid({ x, y, w, h, f }: { x: number; y: number; w: number; h: number; f: Fills }) {
  return <rect x={x} y={y} width={w} height={h} fill={f.hatch} stroke="currentColor" strokeWidth="1.5" />;
}

/** A heavy board in section. */
export function Board({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <rect x={x} y={y} width={w} height={h} fill="currentColor" opacity="0.85" />;
}

/** A solid resilient element: strip, pad, liner, sealant. */
export function Resilient({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <rect x={x} y={y} width={w} height={h} rx="1" className="fill-accent" />;
}

/** A pipe seen from the side: two walls around a clear bore. */
export function Pipe({ d, width = 10 }: { d: string; width?: number }) {
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={d} stroke="currentColor" strokeWidth={width} />
      <path d={d} className="stroke-bg" strokeWidth={width - 3} />
    </g>
  );
}

/** Sound waves as arcs opening to the right. */
export function Waves({ x, y, count = 3, faint = false }: { x: number; y: number; count?: number; faint?: boolean }) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.3" opacity={faint ? 0.35 : 0.8}>
      {Array.from({ length: count }, (_, i) => (
        <path key={i} d={`M${x + i * 11} ${y - 14 - i * 7} q${8 + i * 4} ${14 + i * 7} 0 ${28 + i * 14}`} />
      ))}
    </g>
  );
}

/** Loudspeaker as a neutral sound source. */
export function Source({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="currentColor" strokeWidth="1.5" fill="none">
      <rect x={x} y={y - 20} width="24" height="40" />
      <circle cx={x + 12} cy={y + 6} r="7" />
      <circle cx={x + 12} cy={y - 10} r="3.5" />
    </g>
  );
}

/** Listener: head and shoulders. */
export function Listener({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="currentColor" strokeWidth="1.5" fill="none">
      <circle cx={x} cy={y} r="9" />
      <path d={`M${x - 16} ${y + 30} q0 -17 16 -17 t16 17`} />
    </g>
  );
}

export type DrawingBody = (f: Fills) => ReactNode;
