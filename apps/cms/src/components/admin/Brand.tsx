/**
 * ZARF Akustik brand marks for the admin (login screen + navigation).
 * Same vector master as the website logo (@zarf/content/brand, ADR-0020).
 */
import { brandIcon as icon, brandWordmark as w } from '@zarf/content/brand';

const Wordmark = ({ height }: { height: number }) => (
  <svg height={height} viewBox={w.viewBox} aria-hidden="true" style={{ flexShrink: 0 }}>
    <path d={w.letters} fill="currentColor" />
    <g fill="none" stroke="var(--rv-accent)" strokeWidth={w.subline.stroke} strokeLinecap="butt" strokeLinejoin="miter">
      {w.subline.glyphs.map((g) => (
        <path key={g.x} transform={g.transform} d={g.d} />
      ))}
      {w.rules.map(([x1, y1, x2]) => (
        <path key={x1} d={`M${x1} ${y1}H${x2}`} strokeWidth={w.ruleStroke} />
      ))}
    </g>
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
  const x = (icon.size - 32 * icon.scale) / 2;
  const y = (icon.size - 40 * icon.scale) / 2;
  return (
    <svg width={28} height={28} viewBox={icon.viewBox} role="img" aria-label="ZARF Akustik">
      <rect width={icon.size} height={icon.size} rx={icon.radius} fill={icon.background} />
      <path transform={`translate(${x} ${y}) scale(${icon.scale})`} d={icon.z} fill={icon.ink} />
    </svg>
  );
}
