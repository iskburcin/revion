'use client';

import { BUILDING_TYPES, DOOR_IDS, NOISE_TYPES, type BuildingType, type DoorId, type NoiseType } from '@revion/schemas';
import { ArrowRight, Lightbulb } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { buttonClasses } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { createAppLogger } from '@/lib/logger';
import { buildingTypeHref, doorHref, knowledgeHref, scenarioFor } from '@/lib/site-links';
import { cn } from '@/lib/utils';

const log = createAppLogger('lobby/finder');

export interface FinderDoor {
  readonly id: DoorId;
  readonly slug: string;
  readonly label: string;
}

export interface FinderLabels {
  readonly noise: Record<NoiseType, string>;
  readonly building: Record<BuildingType, string>;
  /** "Bilmiyorum" hint (brief §6). */
  readonly buildingUnknownHint: string;
}

export interface FinderAnswers {
  readonly where: DoorId | null;
  readonly noise: NoiseType | null;
  readonly building: BuildingType | null;
}

/**
 * Brief v3 §4.5: "where" picks the door; the noise and building answers travel with
 * the visitor (`?senaryo=&ses=&yapi=`). "Emin değilim" / "Bilmiyorum" show help.
 */
export function finderResult({ where, noise, building }: FinderAnswers) {
  return {
    door: where,
    scenario: where ? scenarioFor(where, noise) : null,
    showNoiseHelp: noise === 'unsure',
    showBuildingHelp: building === 'unknown',
  };
}

/** Three-question selector that routes the visitor to the right door (product-finder pattern). */
export function SolutionFinder({ doors, labels }: { doors: FinderDoor[]; labels: FinderLabels }) {
  const t = useTranslations('lobby.finder');
  const [answers, setAnswers] = useState<FinderAnswers>({ where: null, noise: null, building: null });
  const result = finderResult(answers);
  const door = doors.find((d) => d.id === result.door);
  const href = door ? doorHref({ slug: door.slug, scenario: result.scenario, noise: answers.noise, building: answers.building }) : null;

  const option = (active: boolean) =>
    cn(
      'min-h-11 rounded-full border px-4 py-2 text-left text-sm transition',
      active ? 'border-accent bg-accent text-accent-ink' : 'border-border bg-surface hover:border-accent',
    );

  const question = <K extends keyof FinderAnswers>(key: K, n: number, legend: string, ids: readonly NonNullable<FinderAnswers[K]>[], label: (id: NonNullable<FinderAnswers[K]>) => string) => (
    <fieldset className="min-w-0">
      <legend className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <span aria-hidden="true" className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-surface-2 text-xs">{n}</span>
        {legend}
      </legend>
      <div className="flex flex-wrap gap-2">
        {ids.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={answers[key] === id}
            onClick={() => setAnswers((a) => ({ ...a, [key]: id }))}
            className={option(answers[key] === id)}
          >
            {label(id)}
          </button>
        ))}
      </div>
    </fieldset>
  );

  return (
    <div className="rounded-3xl border border-border bg-surface p-5 shadow-card sm:p-8">
      <div className="grid gap-8 lg:grid-cols-3">
        {question('where', 1, t('where'), DOOR_IDS, (id) => t(`whereOptions.${id}`))}
        {question('noise', 2, t('what'), NOISE_TYPES, (id) => labels.noise[id])}
        {question('building', 3, t('building'), BUILDING_TYPES, (id) => labels.building[id])}
      </div>

      <div aria-live="polite" className="mt-8 grid gap-4 rounded-2xl bg-surface-2 p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
        {door && href ? (
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-accent uppercase">{t('result')}</p>
            <p className="mt-1 font-display text-2xl leading-snug break-words">{door.label}</p>
            <Link href={buildingTypeHref(answers.building)} className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
              {t('buildingSummary')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <p className="text-sm text-muted">{t('pick')}</p>
        )}
        {door && href && (
          <Link
            href={href}
            onClick={() => log.info('finder.enter', { door: door.id, noise: answers.noise, building: answers.building })}
            className={buttonClasses('primary', 'lg', 'w-full md:w-auto')}
          >
            {t('go')}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        )}
        {(result.showNoiseHelp || result.showBuildingHelp) && (
          <ul className="grid gap-2 border-t border-border pt-4 text-sm md:col-span-2">
            {result.showNoiseHelp && (
              <li>
                <Link href={knowledgeHref('airborneVsImpact')} className="inline-flex min-h-11 items-center gap-2 text-muted hover:text-ink">
                  <Lightbulb className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {t('noiseHelp')}
                </Link>
              </li>
            )}
            {result.showBuildingHelp && (
              <li className="flex gap-2 text-muted">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  {labels.buildingUnknownHint}{' '}
                  <Link href={knowledgeHref('whatToSend')} className="inline-flex min-h-11 items-center font-medium text-ink underline underline-offset-4 sm:min-h-0">
                    {t('buildingHelp')}
                  </Link>
                </span>
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}
