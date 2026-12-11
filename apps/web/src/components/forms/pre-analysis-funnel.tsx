import { getTranslations } from 'next-intl/server';

const STEPS = ['online', 'measurement', 'offer', 'verify'] as const;

/**
 * Brief v3 §8b sales funnel, client default S18–S21: free online pre-analysis → paid
 * on-site measurement and report (credited against the offer if the job goes ahead) →
 * written offer and application → verification if needed. No prices (S20).
 * TODO(client S21): how the travel cost outside Bursa is calculated.
 */
export async function PreAnalysisFunnel() {
  const t = await getTranslations('preAnalysis.funnel');
  return (
    <section aria-labelledby="funnel-title" className="mt-12 rounded-3xl border border-border bg-surface-2 p-5 sm:p-8" data-testid="pre-analysis-funnel">
      <h2 id="funnel-title" className="font-display text-2xl break-words sm:text-3xl">
        {t('title')}
      </h2>
      <p className="mt-2 max-w-2xl text-muted">{t('intro')}</p>
      <ol className="mt-6 grid gap-4 sm:grid-cols-2">
        {STEPS.map((step, index) => (
          <li key={step} className="flex gap-3 rounded-2xl border border-border bg-surface p-4">
            <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-white dark:text-bg">
              {index + 1}
            </span>
            <span className="min-w-0">
              <span className="block font-semibold break-words">{t(`${step}.title`)}</span>
              <span className="mt-1 block text-sm text-muted break-words">{t(`${step}.body`)}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-muted">{t('travel')}</p>
    </section>
  );
}
