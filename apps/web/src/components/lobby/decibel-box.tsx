import type { Locale } from '@revion/schemas';
import { CircleHelp } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { knowledgeHref } from '@/lib/site-links';

/**
 * Decibel box (brief v3 §4.7 + 13-B "yaklaşık, orta frekanslarda"). Only the brief's
 * rule of thumb (≈10 dB ≈ half as loud), no promised figure. The "?" link goes to the
 * knowledge-centre answer until the shared `<Term>` popover exists.
 * TODO(client S36): wording uses the suggested default.
 */
export async function DecibelBox({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'lobby.db' });

  return (
    <section aria-labelledby="db-title" className="rounded-3xl border border-border bg-surface p-6 shadow-card sm:p-8">
      <h2 id="db-title" className="font-display text-2xl leading-snug sm:text-3xl">{t('title')}</h2>
      <p className="mt-3 text-base">{t('body')}</p>
      <Link href={knowledgeHref('decibel')} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent hover:underline">
        <CircleHelp className="h-4 w-4" aria-hidden="true" />
        {t('help')}
      </Link>

      <figure className="mt-6">
        <div className="flex h-28 items-end gap-4" aria-hidden="true">
          <div className="flex h-full flex-1 flex-col justify-end rounded-xl bg-surface-2">
            <div className="h-full rounded-xl bg-muted/40" />
          </div>
          <div className="flex h-full flex-1 flex-col justify-end rounded-xl bg-surface-2">
            <div className="h-1/2 rounded-xl bg-accent" />
          </div>
        </div>
        <figcaption className="mt-2 grid grid-cols-2 gap-4 text-xs text-muted">
          <span>{t('before')}</span>
          <span>{t('after')}</span>
        </figcaption>
      </figure>
      <p className="mt-4 text-xs text-muted">{t('note')}</p>
    </section>
  );
}
