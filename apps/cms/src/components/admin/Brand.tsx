/**
 * Revion brand marks for the admin (login screen + navigation).
 * Same mark as the website logo: a sound wave stopped by a wall.
 */
const Mark = ({ size = 32 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="9" fill="currentColor" />
    <path
      d="M5 16c2.2-5 4.4-5 6.6 0s4.4 5 6.6 0"
      fill="none"
      stroke="var(--theme-bg, #fff)"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <rect x="21" y="7" width="3.2" height="18" rx="1.6" fill="var(--rv-accent, #d9a85c)" />
  </svg>
);

/** Large logo on the login / first-user screens. */
export function Logo() {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.75rem',
        color: 'var(--theme-text)',
      }}
    >
      <Mark size={44} />
      <span style={{ display: 'grid', lineHeight: 1.1 }}>
        <span style={{ fontFamily: 'var(--rv-font-display)', fontSize: '1.9rem', fontWeight: 600 }}>
          Revion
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
    </span>
  );
}

/** Small mark in the navigation. */
export function Icon() {
  return (
    <span style={{ color: 'var(--theme-text)', display: 'inline-flex' }}>
      <Mark size={28} />
    </span>
  );
}
