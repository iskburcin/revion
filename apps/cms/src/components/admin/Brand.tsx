/**
 * ZARF Akustik brand marks for the admin (login screen + navigation).
 * Same geometry as the website logo (@zarf/content `brandWordmark` / `brandIcon`).
 */
import { brandIcon as icon, brandWordmark as w } from '@zarf/content';

const Wordmark = ({ height }: { height: number }) => (
  <svg height={height} viewBox={w.viewBox} aria-hidden="true" style={{ flexShrink: 0 }}>
    <path d={w.letters} fill="none" stroke="currentColor" strokeWidth={w.stroke} strokeLinejoin="bevel" />
    {w.rules.map(([x1, y1, x2, y2]) => (
      <line key={x1} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth={w.ruleStroke} />
    ))}
    <text
      x={w.subline.x}
      y={w.subline.y}
      textAnchor="middle"
      textLength={w.subline.length}
      lengthAdjust="spacing"
      fontSize={w.subline.size}
      fontFamily="var(--font-body)"
      fill="currentColor"
    >
      {w.subline.text}
    </text>
  </svg>
);

/** Large logo on the login / first-user screens. */
export function Logo() {
  return (
    <span
      style={{
        display: 'inline-grid',
        justifyItems: 'center',
        gap: '0.6rem',
        color: 'var(--theme-text)',
      }}
    >
      <span role="img" aria-label="ZARF Akustik" style={{ display: 'inline-flex', alignItems: 'center' }}>
        <Wordmark height={72} />
      </span>
      <span
        style={{
          fontSize: '0.72rem',
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: 'var(--rv-accent)',
        }}
      >
        Yönetim paneli
      </span>
    </span>
  );
}

/** Small mark in the navigation (same as the favicon). */
export function Icon() {
  return (
    <svg width={28} height={28} viewBox={icon.viewBox} aria-label="ZARF Akustik">
      <rect width="512" height="512" rx="96" fill={icon.background} />
      <path d={icon.z} fill="none" stroke={icon.ink} strokeWidth={icon.zStroke} strokeLinejoin="bevel" />
      <path d={icon.rule} fill="none" stroke={icon.accent} strokeWidth={icon.ruleStroke} />
    </svg>
  );
}
