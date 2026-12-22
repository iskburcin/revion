import { localize, type CaseScenario, type Door, type Locale } from '@zarf/schemas';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

/**
 * "Örnek uygulama senaryoları" (brand doc §5.6, plan Ç6, ADR-0021): each case as a
 * problem → application → aim row. Every row carries its kind badge, so an
 * illustrative scenario is never read as a real client reference; a `real` case
 * (with recorded permission) shows "Vaka analizi" instead.
 */
export async function CaseScenarios({ cases, doors, locale }: { cases: CaseScenario[]; doors: Door[]; locale: Locale }) {
  const t = await getTranslations('home.cases');
  if (cases.length === 0) return null;
  const doorById = new Map(doors.map((d) => [d.id, d]));

  return (
    <ol className="mt-10 border-b border-border">
      {cases.map((item, i) => {
        const door = doorById.get(item.door);
        const titleId = `case-${item.slug}`;
        return (
          <li key={item.slug}>
            <article aria-labelledby={titleId} className="grid gap-6 border-t border-border py-8 lg:grid-cols-12 lg:gap-10">
              <header className="min-w-0 lg:col-span-3">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <span aria-hidden="true" className="font-semibold text-accent tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="rounded-full border border-border-strong px-2.5 py-0.5 text-xs font-medium tracking-wide uppercase">
                    {t(`badge.${item.kind}`)}
                  </span>
                </p>
                <h3 id={titleId} className="mt-3 text-xl leading-snug font-semibold break-words">
                  {localize(item.title, locale)}
                </h3>
                {door && (
                  <Link href={`/${door.slug}/`} className="mt-2 inline-flex min-h-11 items-center text-sm text-accent hover:underline">
                    {t('door', { door: localize(door.label, locale) })}
                  </Link>
                )}
              </header>
              <dl className="grid min-w-0 gap-5 sm:grid-cols-3 sm:gap-8 lg:col-span-9">
                {(['problem', 'application', 'result'] as const).map((part) => (
                  <div key={part} className="min-w-0 border-l-2 border-border pl-4 sm:border-l-0 sm:border-t-2 sm:pt-3 sm:pl-0">
                    <dt className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">{t(part)}</dt>
                    <dd className="mt-2 text-base break-words">{localize(item[part], locale)}</dd>
                  </div>
                ))}
              </dl>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
