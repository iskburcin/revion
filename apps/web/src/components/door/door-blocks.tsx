import { localize, type Door, type Locale, type LocalizedString } from '@revion/schemas';
import { Check, ChevronDown, X } from 'lucide-react';
import { Icon } from '@/components/ui/icon';
import { TermLink } from './term-link';

/** Server-rendered door page blocks (ADR-0014). No client JS: panels use <details>. */

/** Block 5: solution layers; technical detail opens in a panel (brief §1, §5). */
export function SolutionLayers({ items, locale, detailLabel }: { items: Door['solutions']; locale: Locale; detailLabel: string }) {
  const l = (value: LocalizedString) => localize(value, locale);
  return (
    <ol className="grid gap-4 lg:grid-cols-2">
      {items.map((item, index) => (
        <li key={item.id} className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex gap-4">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-(--door)">
              <Icon name={item.icon} className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold break-words">
                <span className="mr-2 text-(--door)">{index + 1}.</span>
                {l(item.title)}
              </h3>
              <p className="mt-1 text-muted">{l(item.summary)}</p>
            </div>
          </div>
          {(item.detail || item.terms.length > 0) && (
            <details className="group mt-3">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-medium text-(--door) [&::-webkit-details-marker]:hidden">
                {detailLabel}
                <ChevronDown className="h-4 w-4 transition group-open:rotate-180" aria-hidden="true" />
              </summary>
              {item.detail && <p className="mt-1 text-muted">{l(item.detail)}</p>}
              {item.terms.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {item.terms.map((term) => (
                    <TermLink key={term.slug} slug={term.slug} label={l(term.label)} />
                  ))}
                </div>
              )}
            </details>
          )}
        </li>
      ))}
    </ol>
  );
}

/** Block 6: "Ne vaat ederiz, ne etmeyiz". */
export function PromiseBox({
  promise,
  locale,
  labels,
}: {
  promise: Door['promise'];
  locale: Locale;
  labels: { title: string; will: string; wont: string };
}) {
  const l = (value: LocalizedString) => localize(value, locale);
  return (
    <section aria-labelledby="promise-title" className="rounded-3xl border border-border bg-surface p-6 sm:p-8">
      <h3 id="promise-title" className="font-display text-2xl leading-tight">
        {labels.title}
      </h3>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div>
          <h4 className="mb-3 text-sm font-semibold tracking-wide text-muted uppercase">{labels.will}</h4>
          <ul className="space-y-3">
            {promise.will.map((item) => (
              <li key={item.tr} className="flex gap-3">
                <Check className="mt-1 h-5 w-5 shrink-0 text-(--door)" aria-hidden="true" />
                <span>{l(item)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold tracking-wide text-muted uppercase">{labels.wont}</h4>
          <ul className="space-y-3">
            {promise.wont.map((item) => (
              <li key={item.tr} className="flex gap-3">
                <X className="mt-1 h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
                <span>{l(item)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export interface MatrixRow {
  id: string;
  label: string;
  problem: string;
  direction: string;
}

/**
 * İnşaat door: "Yapı sisteminize göre yalıtım yaklaşımı" (brief §5.3). A table from
 * `md` up; stacked cards on phones (no horizontal scrolling).
 */
export function BuildingMatrix({
  rows,
  labels,
}: {
  rows: MatrixRow[];
  labels: { caption: string; system: string; problem: string; direction: string };
}) {
  return (
    <div>
      <table className="hidden w-full border-separate border-spacing-0 overflow-hidden rounded-2xl border border-border bg-surface text-left md:table">
        <caption className="sr-only">{labels.caption}</caption>
        <thead className="bg-surface-2 text-sm">
          <tr>
            <th scope="col" className="p-4 font-semibold">{labels.system}</th>
            <th scope="col" className="p-4 font-semibold">{labels.problem}</th>
            <th scope="col" className="p-4 font-semibold">{labels.direction}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} data-building={row.id}>
              <th scope="row" className="border-t border-border p-4 align-top font-semibold">{row.label}</th>
              <td className="border-t border-border p-4 align-top text-muted">{row.problem}</td>
              <td className="border-t border-border p-4 align-top text-muted">{row.direction}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="grid gap-3 md:hidden" aria-label={labels.caption}>
        {rows.map((row) => (
          <li key={row.id} data-building={row.id} className="rounded-2xl border border-border bg-surface p-5">
            <h3 className="font-semibold break-words">{row.label}</h3>
            <dl className="mt-2 space-y-2 text-sm">
              <div>
                <dt className="font-medium">{labels.problem}</dt>
                <dd className="text-muted">{row.problem}</dd>
              </div>
              <div>
                <dt className="font-medium">{labels.direction}</dt>
                <dd className="text-muted">{row.direction}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
