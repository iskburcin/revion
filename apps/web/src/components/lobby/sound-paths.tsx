import { localize, type Door, type DoorId, type Locale, type NoiseType } from '@revion/schemas';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { doorHref } from '@/lib/site-links';

/**
 * Signature image (brief v3 §4.3a): a building section with three sound paths
 * (airborne, impact, structural vibration). Each path leads to the matching door
 * scenario. Pure SVG + links: works without JS, keyboard focusable; the list under
 * the drawing is the small-screen and screen-reader version. Labelled "örnek şema".
 */

export interface SoundPathDef {
  readonly id: 'airborne' | 'impact' | 'vibration';
  readonly door: DoorId;
  readonly scenario: string;
  readonly noise: NoiseType;
  /** Number badge position in % of the drawing. */
  readonly badge: { readonly x: number; readonly y: number };
}

export const SOUND_PATHS: readonly SoundPathDef[] = [
  { id: 'airborne', door: 'homeowners', scenario: 'neighbour-wall', noise: 'airborne', badge: { x: 37, y: 29 } },
  { id: 'impact', door: 'homeowners', scenario: 'footsteps', noise: 'impact', badge: { x: 81, y: 52 } },
  { id: 'vibration', door: 'mechanical', scenario: 'booster-pump', noise: 'machine', badge: { x: 37, y: 76 } },
];

const STROKE: Record<SoundPathDef['id'], string> = {
  airborne: 'stroke-(--path-airborne)',
  impact: 'stroke-(--path-impact)',
  vibration: 'stroke-(--path-vibration)',
};
const FILL: Record<SoundPathDef['id'], string> = {
  airborne: 'bg-(--path-airborne)',
  impact: 'bg-(--path-impact)',
  vibration: 'bg-(--path-vibration)',
};

/** Resolves each path to its door link and scenario title from the door content. */
export function resolveSoundPaths(doors: Door[], locale: Locale) {
  return SOUND_PATHS.flatMap((path) => {
    const door = doors.find((d) => d.id === path.door);
    if (!door) return [];
    const scenario = door.problems.find((p) => p.id === path.scenario);
    return [
      {
        ...path,
        href: doorHref({ slug: door.slug, scenario: scenario ? path.scenario : null, noise: path.noise }),
        doorLabel: localize(door.label, locale),
        scenarioLabel: scenario ? localize(scenario.title, locale) : null,
      },
    ];
  });
}

export async function SoundPaths({ doors, locale }: { doors: Door[]; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'lobby.signature' });
  const paths = resolveSoundPaths(doors, locale);

  return (
    <figure className="relative w-full" aria-labelledby="signature-title">
      <div className="relative mx-auto w-full max-w-xl rounded-3xl border border-border bg-surface p-3 shadow-card sm:p-4">
        <span className="absolute top-3 left-3 z-10 rounded-full bg-surface-2 px-2.5 py-1 text-[0.7rem] font-semibold tracking-wide text-muted uppercase sm:top-4 sm:left-4">
          {t('badge')}
        </span>
        <div className="relative aspect-[5/4] w-full">
          <svg viewBox="0 0 400 320" className="h-full w-full" aria-hidden="true">
            {/* ground and soil */}
            <rect x="0" y="262" width="400" height="58" className="fill-surface-2" />
            <line x1="0" y1="262" x2="400" y2="262" className="stroke-border" strokeWidth="2" />
            {/* building shell and roof */}
            <path d="M30 262V52l170-26 170 26v210" className="fill-none stroke-muted" strokeWidth="2.5" strokeLinejoin="round" />
            {/* basement plant room */}
            <rect x="30" y="262" width="340" height="48" className="fill-surface stroke-muted" strokeWidth="2" />
            {/* floor slabs */}
            <rect x="30" y="148" width="340" height="9" className="fill-surface-2 stroke-muted" strokeWidth="1.5" />
            <rect x="30" y="254" width="340" height="8" className="fill-surface-2 stroke-muted" strokeWidth="1.5" />
            {/* party wall between the two flats */}
            <rect x="196" y="52" width="8" height="96" className="fill-surface-2 stroke-muted" strokeWidth="1.5" />
            <rect x="196" y="157" width="8" height="97" className="fill-surface-2 stroke-muted" strokeWidth="1.5" />

            {/* upper-left flat: TV / speaker (airborne source) */}
            <rect x="66" y="104" width="44" height="30" rx="3" className="fill-none stroke-ink" strokeWidth="2" />
            <line x1="88" y1="134" x2="88" y2="146" className="stroke-ink" strokeWidth="2" />
            {/* upper-right flat: person walking (impact source) */}
            <circle cx="300" cy="90" r="7" className="fill-none stroke-ink" strokeWidth="2" />
            <path d="M300 97v24m0 0-9 26m9-26 10 26m-10-18-12-6m12 6 12-8" className="fill-none stroke-ink" strokeWidth="2" strokeLinecap="round" />
            {/* lower flats: listeners */}
            <path d="M262 186c0-8 6-13 12-13s12 5 12 13v8h-24z" className="fill-none stroke-muted" strokeWidth="1.8" />
            <path d="M246 112a8 8 0 0 1 0 14" className="fill-none stroke-muted" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M120 206c0-8 6-13 12-13s12 5 12 13v8h-24z" className="fill-none stroke-muted" strokeWidth="1.8" />
            {/* basement: booster pump on the slab (vibration source) */}
            <rect x="58" y="280" width="46" height="22" rx="3" className="fill-none stroke-ink" strokeWidth="2" />
            <circle cx="72" cy="291" r="6" className="fill-none stroke-ink" strokeWidth="2" />
            <path d="M104 286h18v-10" className="fill-none stroke-ink" strokeWidth="2" />

            {/* 1 airborne: through the party wall */}
            <path d="M112 116c14-10 24 10 38 0s24 10 38 0 24 10 38 0 14 4 20 2" className={`sound-path fill-none ${STROKE.airborne}`} strokeWidth="3" strokeLinecap="round" />
            {/* 2 impact: footstep through the slab into the flat below */}
            <path d="M300 146l-8 6 16 6-16 6 16 6-16 6 8 6" className={`sound-path fill-none ${STROKE.impact}`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            {/* 3 structural vibration: pump → slab → wall → flat above */}
            <path d="M80 280c4-6 8 6 12 0s8 6 12 0M110 270h6c4-4 8 4 12 0s8 4 12 0 8 4 12 0 8 4 12 0V230c-4-4 4-8 0-12s4-8 0-12" className={`sound-path fill-none ${STROKE.vibration}`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          {paths.map((path, i) => (
            <Link
              key={path.id}
              href={path.href}
              data-path={path.id}
              style={{ left: `${path.badge.x}%`, top: `${path.badge.y}%` }}
              className="group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
              aria-label={t('pathLink', { n: i + 1, path: t(`paths.${path.id}.title`), door: path.doorLabel })}
            >
              <span className={`absolute inline-flex h-8 w-8 animate-ping rounded-full opacity-30 motion-reduce:animate-none ${FILL[path.id]}`} />
              <span className={`relative inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-surface text-sm font-bold text-white shadow-card transition group-hover:scale-110 group-focus-visible:scale-110 dark:text-bg ${FILL[path.id]}`}>
                {i + 1}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <figcaption className="mx-auto mt-4 max-w-xl">
        <p id="signature-title" className="text-sm font-semibold">{t('title')}</p>
        <p className="text-sm text-muted">{t('hint')}</p>
        <ol className="mt-3 grid gap-2">
          {paths.map((path, i) => (
            <li key={path.id}>
              <Link href={path.href} className="group flex min-h-11 items-start gap-3 rounded-xl p-2 transition hover:bg-surface-2">
                <span className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white dark:text-bg ${FILL[path.id]}`} aria-hidden="true">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{t(`paths.${path.id}.title`)}</span>
                  <span className="block text-sm text-muted">{t(`paths.${path.id}.body`)}</span>
                  <span className="mt-0.5 inline-flex flex-wrap items-center gap-1 text-sm font-medium text-accent">
                    {path.doorLabel}
                    {path.scenarioLabel && <span className="text-muted">· {path.scenarioLabel}</span>}
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </figcaption>
    </figure>
  );
}
