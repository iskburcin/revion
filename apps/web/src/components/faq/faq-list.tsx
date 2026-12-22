import { localize, type FaqItem, type Locale } from '@zarf/schemas';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { JsonLd } from '@/components/seo/json-ld';
import { Link } from '@/i18n/navigation';
import { isOnFaqPage, knowledgeHref } from '@/lib/paths';
import { faqJsonLd } from '@/lib/seo';

/**
 * Accessible accordion built on <details>/<summary> (no JS needed) plus schema.org
 * FAQPage data. Questions answered on `/sss/` are left out of the data here: that page
 * is their only FAQPage source (ADR-0026).
 */
export function FaqList({
  items,
  locale,
  title,
  id,
  moreLabel,
}: {
  items: FaqItem[];
  locale: Locale;
  title: string;
  id: string;
  /** When set, items with a `knowledgeSlug` link to the full knowledge-centre answer. */
  moreLabel?: string;
}) {
  if (items.length === 0) return null;
  const ownItems = items.filter((item) => !item.knowledgeSlug || !isOnFaqPage(item.knowledgeSlug));
  return (
    <section aria-labelledby={id}>
      {ownItems.length > 0 && <JsonLd data={faqJsonLd(ownItems, locale)} />}
      <h2 id={id} className="mb-6 font-display text-3xl leading-tight sm:text-4xl">
        {title}
      </h2>
      <div className="divide-y divide-border rounded-3xl border border-border bg-surface">
        {items.map((item) => (
          <details key={item.question.tr} className="group px-5 sm:px-7">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
              <span className="break-words">{localize(item.question, locale)}</span>
              <ChevronDown className="h-5 w-5 shrink-0 text-accent transition group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="pb-5 text-muted">{localize(item.answer, locale)}</p>
            {moreLabel && item.knowledgeSlug && (
              <Link
                href={knowledgeHref(item.knowledgeSlug)}
                className="-mt-2 mb-4 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-accent hover:underline"
              >
                {moreLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </details>
        ))}
      </div>
    </section>
  );
}
