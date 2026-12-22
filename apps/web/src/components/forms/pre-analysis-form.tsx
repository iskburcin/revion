'use client';

import { parseDoorQuery, preAnalysisPrefill, type DoorId, type FormDefinition, type NoiseType, type ScenarioAnswers } from '@zarf/schemas';
import { ArrowRight, Pencil } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Icon } from '@/components/ui/icon';
import { createAppLogger } from '@/lib/logger';
import { LeadStepper } from './lead-stepper';
import { PreAssessmentResult } from './pre-assessment-result';
import { doorTheme } from '@/lib/door-theme';

const log = createAppLogger('pre-analysis');

/** `/on-analiz?kapi=<door slug>` opens the form of that door (lobby / knowledge links). */
export const DOOR_PARAM = 'kapi';

export interface PreAnalysisDoor {
  readonly id: DoorId;
  readonly slug: string;
  /** Already localised on the server. */
  readonly label: string;
  readonly icon: string;
  readonly scenarioIds: readonly string[];
}

const CHANGE_EVENT = 'zarf:pre-analysis-door';

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}
const readSearch = () => window.location.search;
/** The static HTML renders without a query; the client reads it after hydration. */
const readServerSearch = () => '';

function setDoorParam(slug: string | null) {
  const url = new URL(window.location.href);
  if (slug) url.searchParams.set(DOOR_PARAM, slug);
  else url.searchParams.delete(DOOR_PARAM);
  window.history.replaceState(window.history.state, '', url);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export interface PreAnalysisFormProps {
  readonly doors: readonly PreAnalysisDoor[];
  readonly forms: Readonly<Record<DoorId, FormDefinition>>;
  /** Door pages (`/<door>/kesif`) fix the door; `/on-analiz` lets the visitor pick it. */
  readonly fixedDoor?: DoorId;
  /** Extra links on the result screen (related knowledge question). */
  readonly successExtra?: ReactNode;
  /** What each door scenario (`?senaryo=`) pre-fills (content data). */
  readonly scenarioAnswers: Readonly<Record<string, ScenarioAnswers>>;
  /** Result-screen note per source, localised. */
  readonly notes: Readonly<Record<NoiseType, string>>;
  /** WhatsApp number, digits with country code. */
  readonly whatsapp: string;
  /** Display phone number (call alternative on the result screen). */
  readonly phone: string;
}

/**
 * Shared pre-assessment form (brief §6.6, ADR-0018/0023). The door is the "proje türü"
 * (stage 1): it comes from the door page, from `?kapi=`, or from the picker below.
 * Stage 1–2 answers are pre-filled from `?senaryo=&ses=` (validated, unknown values dropped).
 * The result screen summarises the answers and hands them off to WhatsApp.
 */
export function PreAnalysisForm({ doors, forms, fixedDoor, successExtra, scenarioAnswers, notes, whatsapp, phone }: PreAnalysisFormProps) {
  const t = useTranslations('preAnalysis');
  const search = useSyncExternalStore(subscribe, readSearch, readServerSearch);
  const [picked, setPicked] = useState<DoorId | null>(null);

  const fromUrl = useMemo(() => {
    const slug = new URLSearchParams(search).get(DOOR_PARAM);
    return doors.find((d) => d.slug === slug)?.id ?? null;
  }, [doors, search]);
  const doorId = fixedDoor ?? picked ?? fromUrl;
  const door = doors.find((d) => d.id === doorId) ?? null;

  const prefill = useMemo(
    () => (door ? preAnalysisPrefill(parseDoorQuery(search, door.scenarioIds), scenarioAnswers) : {}),
    [door, search, scenarioAnswers],
  );

  const choose = useCallback((next: PreAnalysisDoor) => {
    setPicked(next.id);
    setDoorParam(next.slug);
    log.info('door picked', { door: next.id });
  }, []);

  const change = useCallback(() => {
    setPicked(null);
    setDoorParam(null);
    log.info('door cleared');
  }, []);

  if (!door) {
    return (
      <section aria-labelledby="where-title" data-testid="door-picker">
        <h2 id="where-title" className="mb-1 text-lg font-semibold">
          {t('where')}
        </h2>
        <p className="mb-4 text-sm text-muted">{t('whereHint')}</p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {doors.map((option) => (
            <li key={option.id} {...doorTheme(option.id)}>
              <button
                type="button"
                onClick={() => choose(option)}
                className="group flex min-h-16 w-full items-center gap-4 rounded-2xl border border-border bg-surface p-4 text-left transition hover:border-(--door) focus-visible:border-(--door)"
              >
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-(--door)">
                  <Icon name={option.icon} className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1 font-medium break-words">{option.label}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-1" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  // Stage 1 "Proje türü": always shown; only /on-analiz lets the visitor change it.
  const header = (
    <p className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-border bg-surface-2 p-3 text-sm" data-testid="chosen-door">
      <Icon name={door.icon} className="h-5 w-5 shrink-0 text-(--door)" />
      <span className="min-w-0 flex-1 break-words">
        <span className="text-muted">{t('space')}: </span>
        <strong className="font-semibold">{door.label}</strong>
      </span>
      {!fixedDoor && (
        <button
          type="button"
          onClick={change}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 font-medium text-(--door) hover:bg-surface"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          {t('change')}
        </button>
      )}
    </p>
  );

  return (
    <div {...doorTheme(door.id)}>
      <LeadStepper
        key={door.id}
        form={forms[door.id]}
        initialAnswers={prefill}
        header={header}
        renderResult={({ result, submitted, onNew }) => (
          <PreAssessmentResult
            form={forms[door.id]}
            projectType={door.label}
            result={result}
            submitted={submitted}
            whatsapp={whatsapp}
            phone={phone}
            notes={notes}
            onNew={onNew}
            extra={successExtra}
          />
        )}
      />
    </div>
  );
}
