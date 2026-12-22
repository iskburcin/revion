'use client';

import { isFieldVisible, localize, visibleOptions, type FieldDefinition, type FormDefinition, type Locale } from '@zarf/schemas';
import { ArrowLeft, ArrowRight, Check, CircleCheck, Cloud, CloudOff, History, Loader2, ShieldCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { submitErrorKey } from '@/lib/leads/errors';
import { useLeadForm, type LeadFormState, type SaveStatus, type SubmittedSnapshot } from '@/hooks/use-lead-form';
import type { SubmitLeadResult } from '@/lib/leads/lead-service';
import type { ClientServices } from '@/lib/services';
import type { PersistencePolicy } from '@/lib/offline/persistence-policy';
import { cn } from '@/lib/utils';
import { ChoiceField, ConsentField, ContactField, NumberField, TextField } from './fields';
import { FilesField } from './files-field';

function StepProgress({ form, current, onJump }: { form: FormDefinition; current: number; onJump: (i: number) => void }) {
  const t = useTranslations('form');
  const locale = useLocale() as Locale;
  return (
    <nav aria-label={t('stepOf', { current: current + 1, total: form.steps.length })} className="mb-8">
      <p className="mb-3 text-sm text-muted">{t('stepOf', { current: current + 1, total: form.steps.length })}</p>
      <ol className="flex gap-1.5">
        {form.steps.map((step, index) => {
          const done = index < current;
          return (
            <li key={step.id} className="flex-1">
              <button
                type="button"
                disabled={!done}
                onClick={() => onJump(index)}
                aria-current={index === current ? 'step' : undefined}
                aria-label={localize(step.title, locale)}
                className={cn(
                  'block h-1.5 w-full rounded-full transition',
                  index <= current ? 'bg-(--door)' : 'bg-border',
                  done && 'cursor-pointer hover:opacity-70',
                )}
              />
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function SaveIndicator({ status }: { status: SaveStatus }) {
  const t = useTranslations('form');
  const map: Record<SaveStatus, { icon: typeof Cloud; text: string } | null> = {
    idle: null,
    saving: { icon: Loader2, text: t('saving') },
    saved: { icon: Cloud, text: t('saved') },
    error: { icon: CloudOff, text: t('saveError') },
    disabled: { icon: CloudOff, text: t('savingDisabled') },
  };
  const entry = map[status];
  if (!entry) return <span />;
  const StatusIcon = entry.icon;
  return (
    <span role="status" className="inline-flex items-center gap-1.5 text-xs text-muted">
      <StatusIcon className={cn('h-3.5 w-3.5', status === 'saving' && 'animate-spin')} aria-hidden="true" />
      {entry.text}
    </span>
  );
}

function RenderField({ field, formId, state }: { field: FieldDefinition; formId: string; state: LeadFormState }) {
  const common = {
    formId,
    value: state.answers[field.id],
    error: state.errors[field.id],
    onChange: (value: unknown) => state.setAnswer(field.id, value),
  };
  switch (field.type) {
    case 'choice':
      // Dependent options (ADR-0023): only those that fit the earlier answers.
      return <ChoiceField field={{ ...field, options: visibleOptions(field, state.answers) }} {...common} />;
    case 'text':
    case 'textarea':
      return <TextField field={field} {...common} />;
    case 'number':
      return <NumberField field={field} {...common} />;
    case 'email':
    case 'tel':
      return <ContactField field={field} {...common} />;
    case 'consent':
      return <ConsentField field={field} {...common} />;
    case 'files':
      return (
        <FilesField
          field={field}
          formId={formId}
          files={state.files}
          rejected={state.rejected}
          error={state.errors[field.id]}
          onAdd={(picked) => void state.addFiles(field.policyId, picked)}
          onRemove={(key) => void state.removeFile(key)}
          loadBlob={state.getFileBlob}
        />
      );
  }
}

function SuccessPanel({
  reference,
  status,
  onNew,
  extra,
}: {
  reference: string;
  status: 'queued' | 'sent';
  onNew: () => void;
  extra?: ReactNode;
}) {
  const t = useTranslations('form.success');
  const sent = status === 'sent';
  // Brief §8 "Şimdi ne olacak?"; no response-time promise (S7) and no automatic e-mail/SMS (S26).
  const steps = [t('steps.review'), t('steps.contact'), t('steps.measure')];
  return (
    <div role="status" data-testid="lead-success" className="rounded-3xl border border-border bg-surface p-6 text-center shadow-card sm:p-8">
      <CircleCheck className="mx-auto h-14 w-14 text-success" aria-hidden="true" />
      <h2 className="mt-4 font-display text-3xl break-words">{sent ? t('sentTitle') : t('title')}</h2>
      <p className="mt-3 font-mono text-lg break-all">{t('reference', { reference })}</p>
      <p className="mt-3 text-muted">{sent ? t('sentNext') : t('next')}</p>
      {!sent && (
        <p className="mx-auto mt-6 max-w-lg rounded-xl border border-dashed border-accent bg-surface-2 p-4 text-sm">{t('demoNotice')}</p>
      )}
      <div className="mx-auto mt-8 max-w-lg text-left">
        <h3 className="font-semibold">{t('nextTitle')}</h3>
        <ol className="mt-3 space-y-2">
          {steps.map((step, index) => (
            <li key={step} className="flex gap-3 text-sm sm:text-base">
              <span aria-hidden="true" className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-semibold text-(--door)">
                {index + 1}
              </span>
              <span className="break-words">{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-xs text-muted">{t('screenOnly')}</p>
      </div>
      {extra && <div className="mx-auto mt-6 max-w-lg text-left">{extra}</div>}
      <Button variant="secondary" className="mt-6" onClick={onNew}>
        {t('newRequest')}
      </Button>
    </div>
  );
}

export interface LeadStepperProps {
  form: FormDefinition;
  /** Injection points for tests (DIP). */
  services?: ClientServices;
  policy?: PersistencePolicy;
  /** Answers pre-filled from the URL (see `preAnalysisPrefill`). */
  initialAnswers?: Readonly<Record<string, unknown>>;
  /** Extra content on the confirmation screen (WhatsApp, related question). */
  successExtra?: ReactNode;
  /** Shown above the step progress (e.g. the chosen door on /on-analiz). */
  header?: ReactNode;
  /** Replaces the default confirmation screen (pre-assessment result, ADR-0023). */
  renderResult?: (context: ResultContext) => ReactNode;
}

export interface ResultContext {
  readonly result: SubmitLeadResult;
  readonly submitted: SubmittedSnapshot;
  readonly onNew: () => void;
}

/** Data-driven, accessible multi-step lead form. */
export function LeadStepper({ form, services, policy, initialAnswers, successExtra, header, renderResult }: LeadStepperProps) {
  const t = useTranslations('form');
  const locale = useLocale() as Locale;
  const state = useLeadForm({ form, locale, services, policy, initialAnswers });
  const [honeypot, setHoneypot] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Move focus to the step heading on navigation (screen readers + keyboard users).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [state.stepIndex]);

  if (!state.ready) {
    return (
      <div className="flex items-center gap-2 text-muted" role="status">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        {t('saving')}
      </div>
    );
  }

  if (state.result) {
    if (renderResult) return <>{renderResult({ result: state.result, submitted: state.submitted, onNew: () => void state.reset() })}</>;
    return (
      <SuccessPanel reference={state.result.reference} status={state.result.status} onNew={() => void state.reset()} extra={successExtra} />
    );
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (state.isLast) void state.submit(honeypot);
    else state.next();
  };

  return (
    <div>
      {state.restored && (
        <div role="status" className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-surface-2 p-4 text-sm">
          <History className="h-5 w-5 text-(--door)" aria-hidden="true" />
          <span className="flex-1">
            {t('restored')} {!state.policy.persistPii && <span className="text-muted">{t('restoredPiiNote')}</span>}
          </span>
          <Button size="sm" variant="ghost" onClick={() => void state.reset()}>
            {t('startOver')}
          </Button>
          <Button size="sm" variant="secondary" onClick={state.dismissRestored}>
            {t('dismiss')}
          </Button>
        </div>
      )}

      {state.policy.draftsEnabled && (
        <p className="mb-6 flex flex-wrap items-center gap-x-2 text-xs text-muted">
          <ShieldCheck className="h-4 w-4 text-(--door)" aria-hidden="true" />
          {t('localNotice')}
          <Link href="/kvkk" className="font-medium text-(--door) underline underline-offset-2">
            {t('privacySettings')}
          </Link>
        </p>
      )}

      {header}

      <StepProgress form={form} current={state.stepIndex} onJump={state.goTo} />

      <form noValidate onSubmit={onSubmit} className="rounded-3xl border border-border bg-surface p-6 shadow-card sm:p-8">
        <h2 ref={headingRef} tabIndex={-1} className="font-display text-2xl outline-none sm:text-3xl">
          {localize(state.step.title, locale)}
        </h2>
        {state.step.description && <p className="mt-2 text-muted">{localize(state.step.description, locale)}</p>}

        <div className="mt-8 space-y-8">
          {state.step.fields
            .filter((field) => isFieldVisible(field, state.answers))
            .map((field) => (
              <RenderField key={field.id} field={field} formId={form.id} state={state} />
            ))}
        </div>

        {/* Honeypot: hidden from humans and assistive tech, bots fill it. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            {t('honeypot')}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </label>
        </div>

        {state.submitError && (
          <p role="alert" className="mt-6 rounded-xl bg-surface-2 p-3 text-sm text-danger">
            {t(`errors.${submitErrorKey(state.submitError)}` as never)}
          </p>
        )}

        {/*
          Step actions: sticky at the bottom of the viewport on phones so "Devam" is always in
          reach, above the site's mobile action bar (--mobile-action-bar-h, 0 from lg up).
          Buttons stack below 400 px, primary on top.
        */}
        <div
          data-testid="step-actions"
          className="sticky bottom-[var(--mobile-action-bar-h,calc(4.5rem+env(safe-area-inset-bottom)))] z-10 -mx-6 mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface px-6 py-4 sm:-mx-8 sm:px-8 lg:bottom-0"
        >
          <SaveIndicator status={state.saveStatus} />
          <div className="flex w-full flex-col-reverse gap-3 min-[400px]:w-auto min-[400px]:flex-row [&>*]:min-h-11">
            {state.stepIndex > 0 && (
              <Button variant="secondary" onClick={state.back}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {t('back')}
              </Button>
            )}
            <Button type="submit" variant="door" disabled={state.submitting}>
              {state.isLast ? (
                state.submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    {t('submitting')}
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    {t('submit')}
                  </>
                )
              ) : (
                <>
                  {t('next')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
