'use client';

import { DOOR_IDS, type DoorId } from '@revion/schemas';
import { ArrowRight, Lightbulb } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { buttonClasses } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

const NOISE_TYPES = ['airborne', 'impact', 'machine', 'unsure'] as const;
type NoiseType = (typeof NOISE_TYPES)[number];

export interface FinderDoor {
  readonly id: DoorId;
  readonly slug: string;
  readonly label: string;
}

/** Recommendation is driven by "where"; "what" only decides whether to suggest the noise-type guide. */
export function recommend(where: DoorId | null, what: NoiseType | null) {
  return { door: where, showGuide: what === 'unsure' || what === null };
}

/** Two-question selector that routes the visitor to the right door (product-finder pattern). */
export function SolutionFinder({ doors }: { doors: FinderDoor[] }) {
  const t = useTranslations('lobby.finder');
  const [where, setWhere] = useState<DoorId | null>(null);
  const [what, setWhat] = useState<NoiseType | null>(null);
  const baseId = useId();
  const result = recommend(where, what);
  const door = doors.find((d) => d.id === result.door);

  const option = (active: boolean) =>
    cn(
      'min-h-11 rounded-full border px-4 py-2 text-left text-sm transition',
      active ? 'border-accent bg-accent text-accent-ink' : 'border-border bg-surface hover:border-accent',
    );

  return (
    <div className="grid gap-8 rounded-3xl border border-border bg-surface p-6 shadow-card sm:p-8 lg:grid-cols-[1fr_1fr_minmax(16rem,0.8fr)]">
      <fieldset>
        <legend className="mb-3 text-sm font-semibold">{t('where')}</legend>
        <div className="flex flex-wrap gap-2">
          {DOOR_IDS.map((id) => (
            <button key={id} type="button" aria-pressed={where === id} onClick={() => setWhere(id)} className={option(where === id)}>
              {t(`whereOptions.${id}`)}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold">{t('what')}</legend>
        <div className="flex flex-wrap gap-2">
          {NOISE_TYPES.map((id) => (
            <button key={id} type="button" aria-pressed={what === id} onClick={() => setWhat(id)} className={option(what === id)}>
              {t(`whatOptions.${id}`)}
            </button>
          ))}
        </div>
      </fieldset>

      <div aria-live="polite" id={`${baseId}-result`} className="flex flex-col justify-center rounded-2xl bg-surface-2 p-5">
        {door ? (
          <>
            <p className="text-xs font-semibold tracking-wide text-accent uppercase">{t('result')}</p>
            <p className="mt-1 font-display text-xl leading-snug break-words">{door.label}</p>
            <Link href={`/${door.slug}/kesif`} className={buttonClasses('primary', 'md', 'mt-4 self-start')}>
              {t('go')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </>
        ) : (
          <p className="text-sm text-muted">{t('pick')}</p>
        )}
        {result.showGuide && (
          <Link href="/blog/darbe-sesi-ve-hava-dogusu-ses-farki" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink">
            <Lightbulb className="h-4 w-4 text-accent" aria-hidden="true" />
            {t('guide')}
          </Link>
        )}
      </div>
    </div>
  );
}
