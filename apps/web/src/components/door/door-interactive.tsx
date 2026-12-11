'use client';

import { BUILDING_TYPES, doorFormHref, type BuildingType } from '@revion/schemas';
import { ArrowRight, Check, Info } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useState, type ReactNode } from 'react';
import { buttonClasses } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { useDoorSelection } from './use-door-selection';

/**
 * Client islands of the door page (ADR-0014). Server components pass already-localized
 * strings, so these stay small and know nothing about content loading.
 */

export interface ScenarioCardData {
  id: string;
  icon: string;
  title: string;
  summary: string;
}

/** Block 2: picking a scenario writes `?senaryo=` (it travels to the form). */
export function ScenarioCards({ scenarios }: { scenarios: ScenarioCardData[] }) {
  const t = useTranslations('door');
  const ids = scenarios.map((s) => s.id);
  const { selection, update } = useDoorSelection(ids);
  const chosen = scenarios.find((s) => s.id === selection.scenario);

  return (
    <div>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {scenarios.map((item) => {
          const active = item.id === selection.scenario;
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => update({ scenario: active ? undefined : item.id })}
                className={cn(
                  'group relative flex h-full min-h-28 w-full flex-col items-start rounded-2xl border bg-surface p-5 text-left shadow-card transition sm:p-6',
                  active ? 'border-(--door) ring-2 ring-(--door)' : 'border-border hover:border-(--door)',
                )}
              >
                <Icon name={item.icon} className="mb-3 h-7 w-7 text-(--door)" />
                <span className="font-semibold break-words">{item.title}</span>
                <span className="mt-1 text-sm text-muted">{item.summary}</span>
                {active && (
                  <span className="absolute top-4 right-4 inline-flex h-6 w-6 items-center justify-center rounded-full bg-(--door) text-white dark:text-bg">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <p role="status" aria-live="polite" className="mt-4 min-h-6 text-sm text-muted">
        {chosen ? t('scenarioChosen', { scenario: chosen.title }) : t('scenarioHint')}
      </p>
    </div>
  );
}

export interface BuildingOption {
  id: BuildingType;
  label: string;
}

/** Block 3: "Yapınız hangisi?" Writes `?yapi=`; "Bilmiyorum" shows the brief §6 hint. */
export function BuildingSelector({
  options,
  unknownHint,
  scenarioIds,
}: {
  options: BuildingOption[];
  unknownHint: string;
  scenarioIds: string[];
}) {
  const t = useTranslations('door');
  const name = useId();
  const { selection, update } = useDoorSelection(scenarioIds);
  const ordered = BUILDING_TYPES.map((id) => options.find((o) => o.id === id)).filter(Boolean) as BuildingOption[];

  return (
    <fieldset>
      <legend className="sr-only">{t('buildingTitle')}</legend>
      <div className="flex flex-wrap gap-2">
        {ordered.map((option) => {
          const active = selection.building === option.id;
          return (
            <label
              key={option.id}
              className={cn(
                'inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 py-2 text-sm transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--door)',
                active ? 'border-(--door) bg-(--door) text-white dark:text-bg' : 'border-border bg-surface hover:border-(--door)',
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.id}
                checked={active}
                onChange={() => update({ building: option.id })}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>
      {selection.building === 'unknown' && (
        <p className="mt-4 flex gap-2 rounded-2xl border border-border bg-surface-2 p-4 text-sm">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-(--door)" aria-hidden="true" />
          {unknownHint}
        </p>
      )}
    </fieldset>
  );
}

/**
 * Blocks 4–5: the "neden oluyor" / "ne yaparız" text for the chosen building type,
 * falling back to the general text (brief §5 block 3).
 */
export function VariantText({
  general,
  byType,
  labels,
  scenarioIds,
  className,
}: {
  general: string;
  byType: Partial<Record<BuildingType, string>>;
  labels: Partial<Record<BuildingType, string>>;
  scenarioIds: string[];
  className?: string;
}) {
  const t = useTranslations('door');
  const { selection } = useDoorSelection(scenarioIds);
  const building = selection.building && selection.building !== 'unknown' ? selection.building : undefined;
  const specific = building ? byType[building] : undefined;

  return (
    <div aria-live="polite" className={className}>
      {building && (
        <p className="mb-2 text-xs font-semibold tracking-wide text-(--door) uppercase">
          {specific ? t('variantFor', { building: labels[building] ?? '' }) : t('variantGeneral')}
        </p>
      )}
      <p className="text-lg leading-relaxed">{specific ?? general}</p>
    </div>
  );
}

/** Any link to the door form; carries the current scenario and building type. */
export function DoorFormLink({
  slug,
  scenarioIds,
  className,
  children,
}: {
  slug: string;
  scenarioIds: string[];
  className?: string;
  children: ReactNode;
}) {
  const { selection } = useDoorSelection(scenarioIds);
  return (
    <Link href={doorFormHref(slug, selection)} className={className}>
      {children}
    </Link>
  );
}

/**
 * Brief §5 block 7 / §12a: small sticky "Ücretsiz ön analiz" button on phones. Leaves
 * the bottom-right corner to the WhatsApp button. Hidden while the element `hideWhileVisible`
 * (the hero call to action) is on screen, so the same button never shows twice.
 */
export function StickyFormButton({
  slug,
  scenarioIds,
  label,
  hideWhileVisible,
}: {
  slug: string;
  scenarioIds: string[];
  label: string;
  hideWhileVisible?: string;
}) {
  const [heroVisible, setHeroVisible] = useState(false);

  useEffect(() => {
    const target = hideWhileVisible ? document.getElementById(hideWhileVisible) : null;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(Boolean(entry?.isIntersecting)));
    observer.observe(target);
    return () => observer.disconnect();
  }, [hideWhileVisible]);

  return (
    <div
      data-sticky-cta
      hidden={heroVisible}
      className="fixed right-[calc(max(1rem,env(safe-area-inset-right))+4.5rem)] bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-40 md:hidden"
    >
      <DoorFormLink slug={slug} scenarioIds={scenarioIds} className={buttonClasses('door', 'md', 'h-14 w-full shadow-card')}>
        {label}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </DoorFormLink>
    </div>
  );
}
