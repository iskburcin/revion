import { localize, type FaqItem, type Locale } from '@revion/schemas';
import { ChevronDown } from 'lucide-react';
import { JsonLd } from '@/components/seo/json-ld';
import { faqJsonLd } from '@/lib/seo';

/**
 * Accessible accordion built on <details>/<summary> (no JS needed) plus
 * schema.org FAQPage data for search engines.
 */
export function FaqList({ items, locale, title, id }: { items: FaqItem[]; locale: Locale; title: string; id: string }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={id}>
      <JsonLd data={faqJsonLd(items, locale)} />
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
          </details>
        ))}
      </div>
    </section>
  );
}
