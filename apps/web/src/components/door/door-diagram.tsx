import { localize, type DiagramPart, type DoorDiagram, type Locale } from '@revion/schemas';
import type { ReactNode } from 'react';
import { TermLink } from './term-link';

/**
 * "Örnek şema" drawings for the door pages (brief §1: example drawings are labelled as
 * such; §5 blocks 4–5). Simple schematic sections, no dimensions or values. Numbered
 * markers match the legend that comes from content (`door.cause.parts`); the legend
 * carries the text and the "?" links, so the drawing stays readable at 320 px.
 * TODO(client S50): drawings to be approved by the client.
 */

type Point = readonly [number, number];

/** Marker positions per drawing; the legend length must match (unit-tested). */
export const DIAGRAM_MARKERS: Record<DoorDiagram, readonly Point[]> = {
  'floor-ceiling': [
    [200, 46],
    [120, 76],
    [34, 66],
    [270, 152],
    [354, 206],
  ],
  'machine-isolation': [
    [150, 70],
    [108, 176],
    [250, 160],
    [336, 96],
  ],
  'build-stage': [
    [40, 60],
    [150, 140],
    [262, 124],
    [330, 196],
  ],
  'room-in-room': [
    [30, 40],
    [120, 92],
    [200, 196],
    [92, 224],
    [300, 128],
  ],
  venue: [
    [366, 112],
    [316, 186],
    [150, 34],
    [130, 150],
  ],
};

const structure = 'fill-surface-2 stroke-border';
const layer = 'fill-(--door)';

function Marker({ n, at }: { n: number; at: Point }) {
  return (
    <g>
      <circle cx={at[0]} cy={at[1]} r="11" className="fill-ink" />
      <text x={at[0]} y={at[1] + 4} textAnchor="middle" fontSize="12" fontWeight="700" className="fill-bg">
        {n}
      </text>
    </g>
  );
}

function Arrow({ d }: { d: string }) {
  return <path d={d} className="fill-none stroke-(--door)" strokeWidth="2.5" strokeDasharray="5 4" markerEnd="url(#door-arrow)" />;
}

const DRAWINGS: Record<DoorDiagram, ReactNode> = {
  'floor-ceiling': (
    <>
      {/* upstairs floor: floating screed on a resilient layer, edge strip */}
      <rect x="20" y="70" width="320" height="12" rx="2" className={layer} />
      <line x1="20" y1="86" x2="340" y2="86" className="stroke-(--door)" strokeWidth="2" strokeDasharray="3 3" />
      <rect x="20" y="58" width="6" height="30" className={layer} opacity="0.7" />
      <rect x="10" y="90" width="340" height="22" className={structure} strokeWidth="1.5" />
      {/* footsteps: impact enters the structure */}
      <Arrow d="M200 20 L200 64" />
      {/* resiliently hung ceiling below */}
      {[60, 140, 220, 300].map((x) => (
        <line key={x} x1={x} y1="112" x2={x} y2="146" className="stroke-border" strokeWidth="2" />
      ))}
      <rect x="30" y="146" width="300" height="8" rx="2" className={layer} />
      {/* party wall with a decoupled lining */}
      <rect x="362" y="90" width="20" height="160" className={structure} strokeWidth="1.5" />
      <rect x="342" y="150" width="8" height="100" className={layer} />
    </>
  ),
  'machine-isolation': (
    <>
      <rect x="10" y="200" width="380" height="30" className={structure} strokeWidth="1.5" />
      {/* inertia base on mounts */}
      <rect x="70" y="146" width="220" height="22" rx="2" className={structure} strokeWidth="1.5" />
      {[95, 265].map((x) => (
        <path key={x} d={`M${x - 10} 170 l20 6 l-20 6 l20 6 l-20 6`} className="fill-none stroke-(--door)" strokeWidth="3" />
      ))}
      {/* machine */}
      <rect x="100" y="82" width="140" height="64" rx="6" className="fill-surface stroke-ink" strokeWidth="2" />
      {[60, 72, 84].map((r) => (
        <path key={r} d={`M${170 - r / 3} ${80 - r / 4} q${r / 3} -10 ${(2 * r) / 3} 0`} className="fill-none stroke-(--door)" strokeWidth="2" opacity="0.7" />
      ))}
      {/* pipe with a flexible connector and a resilient hanger */}
      <path d="M240 110 H290" className="stroke-ink" strokeWidth="6" />
      <path d="M290 110 q6 -8 12 0 t12 0 t12 0" className="fill-none stroke-(--door)" strokeWidth="6" />
      <path d="M326 110 H390" className="stroke-ink" strokeWidth="6" />
      <line x1="360" y1="20" x2="360" y2="104" className="stroke-border" strokeWidth="2" />
      <rect x="352" y="56" width="16" height="12" rx="3" className={layer} />
    </>
  ),
  'build-stage': (
    <>
      {/* frame: columns and slabs */}
      <rect x="10" y="40" width="14" height="210" className={structure} strokeWidth="1.5" />
      <rect x="376" y="40" width="14" height="210" className={structure} strokeWidth="1.5" />
      <rect x="10" y="150" width="380" height="16" className={structure} strokeWidth="1.5" />
      <rect x="10" y="30" width="380" height="14" className={structure} strokeWidth="1.5" />
      {/* floating screed with edge strips */}
      <rect x="30" y="132" width="340" height="12" rx="2" className={layer} />
      <rect x="25" y="126" width="5" height="22" className={layer} opacity="0.7" />
      <rect x="370" y="126" width="5" height="22" className={layer} opacity="0.7" />
      {/* risky service penetration */}
      <rect x="254" y="44" width="10" height="106" className="fill-surface stroke-ink" strokeWidth="1.5" />
      <path d="M248 116 l20 16 M268 116 l-20 16" className="stroke-(--door)" strokeWidth="3" />
      {/* decoupled partition: two separate studs with infill */}
      <rect x="310" y="168" width="8" height="80" className={layer} />
      <rect x="338" y="168" width="8" height="80" className={layer} />
      <rect x="320" y="172" width="16" height="72" className="fill-surface-2" />
    </>
  ),
  'room-in-room': (
    <>
      {/* main structure */}
      <rect x="10" y="20" width="380" height="230" rx="4" className={structure} strokeWidth="1.5" />
      <rect x="26" y="34" width="348" height="200" rx="2" className="fill-surface" />
      {/* inner shell, never touching the outer one */}
      <rect x="56" y="62" width="264" height="132" rx="2" className="fill-none stroke-(--door)" strokeWidth="6" />
      {/* floating floor on resilient bearings */}
      <rect x="50" y="202" width="280" height="12" rx="2" className={layer} />
      {[70, 130, 190, 250, 310].map((x) => (
        <rect key={x} x={x - 6} y="216" width="12" height="10" rx="2" className="fill-ink" opacity="0.6" />
      ))}
      {/* door gap and ventilation */}
      <rect x="316" y="120" width="10" height="70" className="fill-surface" />
      <path d="M330 70 H380" className="stroke-ink" strokeWidth="8" />
      <Arrow d="M150 128 C200 100 250 100 300 128" />
    </>
  ),
  venue: (
    <>
      <rect x="10" y="50" width="300" height="180" rx="4" className={structure} strokeWidth="1.5" />
      <rect x="24" y="64" width="272" height="152" className="fill-surface" />
      {/* neighbour on the right */}
      <rect x="330" y="50" width="60" height="180" className="fill-surface-2" opacity="0.6" />
      {/* wall and ceiling lining */}
      <rect x="290" y="64" width="6" height="152" className={layer} />
      <rect x="24" y="64" width="272" height="6" className={layer} />
      {/* equipment on mounts */}
      <rect x="120" y="22" width="60" height="20" rx="3" className="fill-surface stroke-ink" strokeWidth="2" />
      <rect x="126" y="42" width="8" height="8" className={layer} />
      <rect x="166" y="42" width="8" height="8" className={layer} />
      {/* sound towards the neighbour; echo inside */}
      <Arrow d="M200 150 C260 140 300 130 380 120" />
      {[20, 34, 48].map((r) => (
        <path key={r} d={`M${80 - r / 2} ${170 + r / 4} a${r} ${r} 0 0 1 ${r} ${-r}`} className="fill-none stroke-ink" strokeWidth="1.5" opacity="0.5" />
      ))}
    </>
  ),
};

export function DoorDiagramFigure({
  diagram,
  parts,
  locale,
  caption,
  title,
}: {
  diagram: DoorDiagram;
  parts: DiagramPart[];
  locale: Locale;
  caption: string;
  title: string;
}) {
  const markers = DIAGRAM_MARKERS[diagram];
  return (
    <figure className="rounded-3xl border border-border bg-surface p-4 sm:p-6">
      <svg viewBox="0 0 400 260" role="img" aria-label={title} className="h-auto w-full max-w-full">
        <defs>
          <marker id="door-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" className="fill-(--door)" />
          </marker>
        </defs>
        {DRAWINGS[diagram]}
        {markers.map((at, index) => (
          <Marker key={index} n={index + 1} at={at} />
        ))}
      </svg>
      <figcaption>
        <p className="mt-3 inline-block rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold tracking-wide text-muted uppercase">
          {caption}
        </p>
        <ol className="mt-4 space-y-1">
          {parts.map((part, index) => (
            <li key={part.label.tr} className="flex min-h-11 items-center gap-3">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-bg">
                {index + 1}
              </span>
              <span className="flex-1 break-words">{localize(part.label, locale)}</span>
              {part.term && <TermLink slug={part.term.slug} label={localize(part.term.label, locale)} compact />}
            </li>
          ))}
        </ol>
      </figcaption>
    </figure>
  );
}
