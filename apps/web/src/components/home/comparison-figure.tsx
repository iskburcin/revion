/**
 * Small technical-drawing figures for the technical comparison (ZARF brief §6.5).
 * Each pair shows the common practice and the system design side by side. They are
 * decorative: the text next to them carries the meaning (aria-hidden). Structure
 * uses `currentColor`; isolation elements use the accent. Not to scale.
 */

export const COMPARISON_ROWS = ['foam', 'wall', 'fixing', 'base'] as const;
export type ComparisonRow = (typeof COMPARISON_ROWS)[number];
export type ComparisonSide = 'common' | 'system';

function Spring({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  const step = (y2 - y1) / 6;
  const pts = [`${x},${y1}`];
  for (let i = 1; i < 6; i++) pts.push(`${x + (i % 2 ? 5 : -5)},${y1 + step * i}`);
  pts.push(`${x},${y2}`);
  return <polyline points={pts.join(' ')} fill="none" className="stroke-accent" strokeWidth="1.5" strokeLinejoin="round" />;
}

/** Existing masonry/concrete wall on the left edge of a figure. */
function Wall({ id }: { id: string }) {
  return <rect x="8" y="8" width="22" height="84" fill={`url(#${id})`} stroke="currentColor" strokeWidth="1.25" />;
}

/** Sound waves arriving from the left (neighbour side). */
function Waves({ strong }: { strong: boolean }) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.1" opacity={strong ? 0.7 : 0.25}>
      <path d="M140 38 q6 12 0 24" />
      <path d="M150 32 q9 18 0 36" />
    </g>
  );
}

function Drawing({ row, side, id }: { row: ComparisonRow; side: ComparisonSide; id: string }) {
  const wool = (
    <pattern id={`${id}-wool`} width="8" height="6" patternUnits="userSpaceOnUse">
      <path d="M0 3 q2 -3 4 0 t4 0" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.5" />
    </pattern>
  );

  switch (row) {
    case 'foam':
      return side === 'common' ? (
        <>
          <Wall id={id} />
          <polyline points="30,8 40,16 30,24 40,32 30,40 40,48 30,56 40,64 30,72 40,80 30,88" fill="none" stroke="currentColor" strokeWidth="1.25" />
          <Waves strong />
        </>
      ) : (
        <>
          <defs>{wool}</defs>
          <Wall id={id} />
          <rect x="36" y="10" width="20" height="80" fill={`url(#${id}-wool)`} />
          <rect x="58" y="8" width="5" height="84" fill="currentColor" opacity="0.85" />
          <rect x="64" y="8" width="5" height="84" fill="currentColor" opacity="0.85" />
          <line x1="33" y1="8" x2="33" y2="92" className="stroke-accent" strokeWidth="1.5" strokeDasharray="4 3" />
          <Waves strong={false} />
        </>
      );
    case 'wall':
      return side === 'common' ? (
        <>
          <Wall id={id} />
          <rect x="30" y="8" width="8" height="84" fill="none" stroke="currentColor" strokeWidth="1" />
          <rect x="38" y="8" width="5" height="84" fill="currentColor" opacity="0.85" />
          <g stroke="currentColor" strokeWidth="1.25">
            <line x1="30" y1="28" x2="43" y2="28" />
            <line x1="30" y1="72" x2="43" y2="72" />
          </g>
          <Waves strong />
        </>
      ) : (
        <>
          <defs>{wool}</defs>
          <rect x="20" y="8" width="5" height="84" fill="currentColor" opacity="0.85" />
          <rect x="26" y="8" width="5" height="84" fill="currentColor" opacity="0.85" />
          <rect x="33" y="10" width="36" height="80" fill={`url(#${id}-wool)`} />
          <rect x="71" y="8" width="5" height="84" fill="currentColor" opacity="0.85" />
          <rect x="77" y="8" width="5" height="84" fill="currentColor" opacity="0.85" />
          <line x1="16" y1="94" x2="86" y2="94" className="stroke-accent" strokeWidth="2" />
          <Waves strong={false} />
        </>
      );
    case 'fixing':
      return (
        <>
          <rect x="8" y="6" width="160" height="16" fill={`url(#${id})`} stroke="currentColor" strokeWidth="1.25" />
          {side === 'common' ? (
            <g stroke="currentColor" strokeWidth="1.5">
              <line x1="50" y1="22" x2="50" y2="72" />
              <line x1="126" y1="22" x2="126" y2="72" />
            </g>
          ) : (
            <>
              <g stroke="currentColor" strokeWidth="1.5">
                <line x1="50" y1="22" x2="50" y2="38" />
                <line x1="50" y1="58" x2="50" y2="72" />
                <line x1="126" y1="22" x2="126" y2="38" />
                <line x1="126" y1="58" x2="126" y2="72" />
              </g>
              <Spring x={50} y1={38} y2={58} />
              <Spring x={126} y1={38} y2={58} />
            </>
          )}
          <rect x="24" y="72" width="128" height="6" fill="currentColor" opacity="0.85" />
          {side === 'common' && (
            <g fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6">
              <path d="M70 88 q4 -4 8 0 t8 0 t8 0 t8 0" />
            </g>
          )}
        </>
      );
    case 'base':
      return (
        <>
          <rect x="8" y="78" width="160" height="14" fill={`url(#${id})`} stroke="currentColor" strokeWidth="1.25" />
          {side === 'common' ? (
            <>
              <g stroke="currentColor" strokeWidth="1.5" fill="none">
                <rect x="52" y="36" width="72" height="42" />
                <circle cx="76" cy="57" r="10" />
              </g>
              <g fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6">
                <path d="M20 86 q4 -4 8 0 t8 0" />
                <path d="M140 86 q4 -4 8 0 t8 0" />
              </g>
            </>
          ) : (
            <>
              <g stroke="currentColor" strokeWidth="1.5" fill="none">
                <rect x="56" y="22" width="64" height="34" />
                <circle cx="78" cy="39" r="9" />
              </g>
              <rect x="44" y="56" width="88" height="8" fill={`url(#${id})`} stroke="currentColor" strokeWidth="1.25" />
              <Spring x={54} y1={64} y2={78} />
              <Spring x={122} y1={64} y2={78} />
            </>
          )}
        </>
      );
  }
}

/** `idPrefix` keeps pattern ids unique when the same figure appears twice on a page. */
export function ComparisonFigure({ row, side, idPrefix = 'cmp' }: { row: ComparisonRow; side: ComparisonSide; idPrefix?: string }) {
  const id = `${idPrefix}-${row}-${side}`;
  return (
    <svg viewBox="0 0 176 100" aria-hidden="true" focusable="false" className="h-auto w-full max-w-44 text-ink">
      <defs>
        <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" strokeWidth="1" opacity="0.35" />
        </pattern>
      </defs>
      <Drawing row={row} side={side} id={id} />
    </svg>
  );
}
