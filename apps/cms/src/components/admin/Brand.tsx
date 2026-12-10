/**
 * Revion brand marks for the admin (login screen + navigation).
 * Same as the website logo: red vibration pulse + "REVION" wordmark (client logo).
 */
const PULSE = '0,20 9,20 11,15 13,24 15,3 18,37 21,9 24,29 26,20 30,20';

const Pulse = ({ height }: { height: number }) => (
  <svg height={height} viewBox="0 0 30 40" aria-hidden="true" style={{ flexShrink: 0 }}>
    <polyline
      points={PULSE}
      fill="none"
      stroke="var(--rv-pulse, #f8395b)"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Large logo on the login / first-user screens. */
export function Logo() {
  return (
    <span
      style={{
        display: 'inline-grid',
        justifyItems: 'center',
        gap: '0.4rem',
        color: 'var(--theme-text)',
      }}
    >
      <span role="img" aria-label="Revion" style={{ display: 'inline-flex', alignItems: 'center' }}>
        <Pulse height={48} />
        <span
          aria-hidden="true"
          style={{
            fontFamily: 'var(--rv-font-wordmark)',
            fontSize: '2.6rem',
            lineHeight: 1,
            letterSpacing: '0.04em',
          }}
        >
          {/* Literal capitals: CSS uppercase in Turkish would render "REVİON". */}
          REVION
        </span>
        <svg height={48} width={16} viewBox="0 0 16 40" aria-hidden="true">
          <line
            x1="0"
            y1="20"
            x2="16"
            y2="20"
            stroke="var(--rv-pulse, #f8395b)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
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
    <svg width={28} height={28} viewBox="0 0 512 512" aria-label="Revion">
      <rect width="512" height="512" rx="120" fill="#0c1830" />
      <polyline
        points="64,256 150,256 172,206 194,300 222,96 262,420 296,150 328,346 350,256 448,256"
        fill="none"
        stroke="#f8395b"
        strokeWidth="30"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
