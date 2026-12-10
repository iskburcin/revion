import { localize, type Door, type DoorId, type Locale } from '@revion/schemas';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

/**
 * Interactive building cross-section: each hotspot opens the matching door.
 * Pure SVG + links (works without JS, keyboard focusable); a text list below
 * the drawing keeps it usable on small screens and for screen readers.
 */

/** Hotspot positions in % of the drawing (x, y). */
const HOTSPOTS: Record<DoorId, { x: number; y: number }> = {
  mechanical: { x: 34, y: 12 },
  homeowners: { x: 34, y: 46 },
  projects: { x: 82, y: 34 },
  engineering: { x: 34, y: 86 },
  commercial: { x: 48, y: 73 },
};

export async function BuildingMap({ doors, locale }: { doors: Door[]; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'lobby.map' });

  return (
    <figure className="relative w-full">
      <div className="relative mx-auto aspect-[4/3] w-full max-w-xl">
        <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
          {/* ground */}
          <line x1="10" y1="236" x2="390" y2="236" className="stroke-border" strokeWidth="2" />
          {/* finished building */}
          <rect x="40" y="50" width="190" height="186" rx="4" className="fill-surface stroke-border" strokeWidth="2" />
          {/* roof plant room */}
          <rect x="70" y="22" width="80" height="28" rx="3" className="fill-surface-2 stroke-border" strokeWidth="2" />
          <circle cx="92" cy="36" r="7" className="fill-none stroke-accent" strokeWidth="2" />
          <path d="M108 30h30M108 36h30M108 42h30" className="stroke-muted" strokeWidth="2" />
          {/* floors with windows */}
          {[78, 118, 158, 198].map((y) => (
            <g key={y}>
              <line x1="40" y1={y + 28} x2="230" y2={y + 28} className="stroke-border" strokeWidth="1.5" />
              {[58, 98, 138, 178].map((x) => (
                <rect key={x} x={x} y={y - 8} width="26" height="20" rx="2" className="fill-surface-2 stroke-border" />
              ))}
            </g>
          ))}
          {/* sound waves between flats */}
          <path d="M120 128c6-6 6-14 0-20M128 132c10-10 10-22 0-32" className="fill-none stroke-accent" strokeWidth="2" strokeLinecap="round" />
          {/* ground-floor shop awning (commercial door) */}
          <path d="M150 206h80l-6 10h-68z" className="fill-accent/20 stroke-accent" strokeWidth="1.5" />
          {/* basement studio */}
          <rect x="40" y="236" width="190" height="52" rx="4" className="fill-surface-2 stroke-border" strokeWidth="2" />
          <rect x="62" y="248" width="146" height="30" rx="3" className="fill-none stroke-accent" strokeWidth="2" strokeDasharray="5 4" />
          <path d="M84 270v-14M94 270v-8M104 270v-18M114 270v-6M124 270v-12" className="stroke-muted" strokeWidth="2" strokeLinecap="round" />
          {/* building under construction + crane */}
          <path d="M270 236V110h90v126" className="fill-none stroke-border" strokeWidth="2" strokeDasharray="6 5" />
          {[140, 170, 200].map((y) => (
            <line key={y} x1="270" y1={y} x2="360" y2={y} className="stroke-border" strokeWidth="2" />
          ))}
          <path d="M300 236V40M300 40h80M300 52l70-12M372 40v26" className="fill-none stroke-muted" strokeWidth="2.5" />
          <rect x="364" y="66" width="16" height="10" className="fill-accent" />
        </svg>

        {doors.map((door) => {
          const spot = HOTSPOTS[door.id];
          return (
            <Link
              key={door.id}
              href={`/${door.slug}`}
              data-door={door.id}
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              className="group absolute -translate-x-1/2 -translate-y-1/2"
              aria-label={localize(door.label, locale)}
            >
              <span className="relative flex h-11 w-11 items-center justify-center">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/30 motion-reduce:animate-none" />
                <span className="relative inline-flex h-5 w-5 rounded-full border-2 border-bg bg-accent shadow-card transition group-hover:scale-125 group-focus-visible:scale-125" />
              </span>
              <span className="pointer-events-none absolute top-full left-1/2 z-10 mt-1 hidden w-max max-w-[14rem] -translate-x-1/2 rounded-lg bg-ink px-3 py-1.5 text-xs font-medium text-bg shadow-card group-hover:block group-focus-visible:block">
                {localize(door.label, locale)}
              </span>
            </Link>
          );
        })}
      </div>

      <figcaption className="mt-4">
        <p className="text-sm font-semibold">{t('title')}</p>
        <p className="text-xs text-muted">{t('hint')}</p>
        <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
          {doors.map((door) => (
            <li key={door.id}>
              <Link href={`/${door.slug}`} className="inline-flex min-h-11 items-center gap-2 text-muted hover:text-ink">
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-accent" />
                {t(`points.${door.id}`)}
              </Link>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
