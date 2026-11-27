'use client';

import { localize, type Guide, type Locale } from '@revion/schemas';
import { ArrowRight, Lightbulb } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { Link } from '@/i18n/navigation';

/** Collapsible "how can I tell?" guidance under a field, with an optional blog link. */
export function GuideNote({ guide }: { guide: Guide }) {
  const t = useTranslations('form');
  const locale = useLocale() as Locale;
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="mt-3">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 text-sm font-medium text-(--door) hover:underline"
      >
        <Lightbulb className="h-4 w-4" aria-hidden="true" />
        {localize(guide.title, locale) || t('guideToggle')}
      </button>
      <div id={panelId} hidden={!open} className="mt-2 rounded-xl border border-border bg-surface-2 p-4 text-sm leading-relaxed text-ink">
        <p>{localize(guide.body, locale)}</p>
        {guide.blogSlug && (
          <Link href={`/blog/${guide.blogSlug}`} target="_blank" className="mt-2 inline-flex items-center gap-1 font-medium text-(--door) hover:underline">
            {t('readMore')}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}
