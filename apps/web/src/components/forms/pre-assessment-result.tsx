'use client';

import { summarizeLeadAnswers, type FormDefinition, type Locale, type NoiseType } from '@zarf/schemas';
import { ClipboardList, Info, MessageCircle, Phone, ShieldAlert } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Button, buttonClasses } from '@/components/ui/button';
import type { SubmittedSnapshot } from '@/hooks/use-lead-form';
import type { SubmitLeadResult } from '@/lib/leads/lead-service';
import { whatsappSummaryText } from '@/lib/leads/whatsapp-summary';
import { createAppLogger } from '@/lib/logger';
import { whatsappHref } from '@/lib/site-links';

const log = createAppLogger('pre-assessment');

export interface PreAssessmentResultProps {
  readonly form: FormDefinition;
  /** Project type = the door, already localised. */
  readonly projectType: string;
  readonly result: SubmitLeadResult;
  readonly submitted: SubmittedSnapshot;
  /** Digits with country code (`siteConfig.contact.whatsapp`). */
  readonly whatsapp: string;
  /** Display phone (`siteConfig.contact.phone`): the alternative to WhatsApp. */
  readonly phone: string;
  /** "Ön değerlendirme notu" per source, already localised (content data). */
  readonly notes: Readonly<Record<NoiseType, string>>;
  readonly onNew: () => void;
  /** Extra links (related knowledge question). */
  readonly extra?: ReactNode;
}

/**
 * Result screen of the pre-assessment (brief §6.6, ADR-0023): a short, non-binding summary
 * of the answers, one note based on the source, and a WhatsApp hand-off with the summary
 * prefilled. Phase 1 has no server (D1), so WhatsApp is how the request reaches the owner;
 * with the API on, the lead is already stored and WhatsApp stays as an option.
 */
export function PreAssessmentResult({ form, projectType, result, submitted, whatsapp, phone, notes, onNew, extra }: PreAssessmentResultProps) {
  const t = useTranslations('preAssessment');
  const locale = useLocale() as Locale;
  const sent = result.status === 'sent';
  const lines = summarizeLeadAnswers(form, submitted.answers, locale);
  const noise = submitted.answers.noiseType as NoiseType | undefined;
  const note = noise ? notes[noise] : notes.unsure;

  const message = whatsappSummaryText({
    greeting: t('message.greeting'),
    referenceLine: t('reference', { reference: result.reference }),
    projectTypeLine: `${t('projectType')}: ${projectType}`,
    lines,
    closing: [...(submitted.fileCount > 0 ? [t('message.files')] : []), t('message.closing')],
  });
  const href = whatsappHref(whatsapp, message);

  return (
    <section
      aria-labelledby="pre-assessment-result-title"
      data-testid="lead-success"
      className="rounded-3xl border border-border bg-surface p-5 shadow-card sm:p-8"
    >
      <div role="status">
        <h2 id="pre-assessment-result-title" className="font-display text-2xl break-words sm:text-3xl">
          {sent ? t('sentTitle') : t('queuedTitle')}
        </h2>
        <p className="mt-2 font-mono text-base break-all sm:text-lg" data-testid="lead-reference">
          {t('reference', { reference: result.reference })}
        </p>
        <p className="mt-3 text-muted">{sent ? t('sentBody') : t('queuedBody')}</p>
      </div>

      <div className="mt-6">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="whatsapp-handoff"
          onClick={() => log.info('whatsapp hand-off opened', { door: form.door, status: result.status, lines: lines.length })}
          className={buttonClasses(sent ? 'secondary' : 'primary', 'lg', 'w-full min-h-11 px-5 text-center sm:w-auto')}
        >
          <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="break-words">{t('whatsappCta')}</span>
        </a>
        <p className="mt-2 text-xs text-muted sm:text-sm">{t('whatsappPrivacy')}</p>
        <a
          href={`tel:${phone.replace(/[^\d+]/g, '')}`}
          data-testid="call-alternative"
          className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium break-words hover:text-(--door)"
        >
          <Phone className="h-4 w-4 shrink-0 text-(--door)" aria-hidden="true" />
          {t('callAlternative', { phone })}
        </a>
      </div>

      <div className="mt-8">
        <h3 className="flex items-center gap-2 font-semibold">
          <ClipboardList className="h-5 w-5 shrink-0 text-(--door)" aria-hidden="true" />
          {t('summaryTitle')}
        </h3>
        <dl className="mt-3 divide-y divide-border rounded-2xl border border-border" data-testid="lead-summary">
          <SummaryRow label={t('projectType')} value={projectType} />
          {lines.map((line) => (
            <SummaryRow key={line.fieldId} label={line.label} value={line.value} />
          ))}
          {submitted.fileCount > 0 && <SummaryRow label={t('files')} value={t('filesCount', { count: submitted.fileCount })} />}
        </dl>
      </div>

      <div className="mt-6 rounded-2xl bg-surface-2 p-4">
        <h3 className="flex items-center gap-2 font-semibold">
          <Info className="h-5 w-5 shrink-0 text-(--door)" aria-hidden="true" />
          {t('noteTitle')}
        </h3>
        <p className="mt-2 text-sm break-words sm:text-base">{note}</p>
      </div>

      <p className="mt-4 flex gap-2 rounded-2xl border border-dashed border-border-strong p-4 text-sm" data-testid="lead-disclaimer">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-(--door)" aria-hidden="true" />
        <span className="break-words">{t('disclaimer')}</span>
      </p>

      {extra && <div className="mt-6">{extra}</div>}

      <Button variant="secondary" className="mt-6 w-full sm:w-auto" onClick={onNew}>
        {t('newRequest')}
      </Button>
      <p className="mt-4 text-xs text-muted">{t('screenOnly')}</p>
    </section>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 p-3 sm:grid-cols-[minmax(0,14rem)_1fr] sm:gap-4 sm:p-4">
      <dt className="text-sm text-muted break-words">{label}</dt>
      <dd className="font-medium break-words">{value}</dd>
    </div>
  );
}
