import { buildingTypeLabels } from '@revion/content';
import type { Locale } from '@revion/schemas';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { toMatrixRows, type BuildingTypeMatrixRow } from '@/lib/building-types';
import { getContent } from '@/lib/content/static-repository';
import { cn } from '@/lib/utils';

export interface BuildingTypeMatrixLabels {
  readonly title: string;
  readonly system: string;
  readonly problem: string;
  readonly approach: string;
  readonly more: string;
  readonly note: string;
}

export interface BuildingTypeMatrixViewProps {
  readonly rows: readonly BuildingTypeMatrixRow[];
  readonly labels: BuildingTypeMatrixLabels;
  /** Heading level of the title: "h2" on its own page, "h3" inside a door section. */
  readonly headingLevel?: 'h2' | 'h3';
  /** Id of the title (for aria-labelledby). Must be unique on the page. */
  readonly id?: string;
  readonly className?: string;
}

/**
 * Presentational matrix (brief §5.3): a table from md up, stacked cards on phones.
 * Pure: takes ready rows and labels, so it is easy to test and reuse.
 */
export function BuildingTypeMatrixView({
  rows,
  labels,
  headingLevel = 'h2',
  id = 'building-type-matrix',
  className,
}: BuildingTypeMatrixViewProps) {
  const Heading = headingLevel;
  return (
    <section aria-labelledby={id} className={cn('min-w-0', className)} data-testid="building-type-matrix">
      <Heading id={id} className="mb-2 font-display text-2xl leading-tight break-words sm:text-3xl">
        {labels.title}
      </Heading>
      <p className="mb-6 text-sm text-muted">{labels.note}</p>

      {/* Phones and small tablets: one card per system. */}
      <ul className="grid gap-3 md:hidden">
        {rows.map((row) => (
          <li key={row.id} data-building-type={row.id} className="rounded-2xl border border-border bg-surface p-4">
            <p className="font-semibold break-words">{row.label}</p>
            <dl className="mt-2 space-y-2 text-sm">
              <div>
                <dt className="text-muted">{labels.problem}</dt>
                <dd className="break-words">{row.problem}</dd>
              </div>
              <div>
                <dt className="text-muted">{labels.approach}</dt>
                <dd className="break-words">{row.approach}</dd>
              </div>
            </dl>
            <Link href={row.href} className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-accent">
              {labels.more}
              <span className="sr-only">: {row.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>

      {/* md and up: a real table. */}
      <div className="hidden overflow-hidden rounded-2xl border border-border md:block">
        <table className="w-full table-fixed border-collapse bg-surface text-left text-sm">
          <caption className="sr-only">{labels.title}</caption>
          <thead className="bg-surface-2">
            <tr>
              <th scope="col" className="w-1/4 px-4 py-3 font-semibold">{labels.system}</th>
              <th scope="col" className="px-4 py-3 font-semibold">{labels.problem}</th>
              <th scope="col" className="px-4 py-3 font-semibold">{labels.approach}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr key={row.id} data-building-type={row.id}>
                <th scope="row" className="px-4 py-3 align-top font-medium">
                  <Link href={row.href} className="inline-flex min-h-11 items-center gap-1 break-words hover:text-accent">
                    {row.label}
                    <ArrowRight className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  </Link>
                </th>
                <td className="px-4 py-3 align-top break-words text-muted">{row.problem}</td>
                <td className="px-4 py-3 align-top break-words">{row.approach}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export interface BuildingTypeMatrixProps {
  readonly locale: Locale;
  /** Default "h2". Use "h3" when the matrix sits inside a section that has its own h2. */
  readonly headingLevel?: 'h2' | 'h3';
  /** Default "building-type-matrix". */
  readonly id?: string;
  readonly className?: string;
}

/**
 * "Yapı sisteminize göre yalıtım yaklaşımı" (brief §5.3) — server component.
 * Drop-in for the İnşaat door: `<BuildingTypeMatrix locale={locale} headingLevel="h3" />`.
 * Rows come from the building-type pages (one row per known type, linked to its page);
 * titles from the `buildingTypes.matrix` messages.
 */
export async function BuildingTypeMatrix({ locale, headingLevel, id, className }: BuildingTypeMatrixProps) {
  const t = await getTranslations({ locale, namespace: 'buildingTypes.matrix' });
  const rows = toMatrixRows(getContent().listBuildingTypes(), buildingTypeLabels, locale);
  const labels: BuildingTypeMatrixLabels = {
    title: t('title'),
    system: t('system'),
    problem: t('problem'),
    approach: t('approach'),
    more: t('more'),
    note: t('note'),
  };
  return <BuildingTypeMatrixView rows={rows} labels={labels} headingLevel={headingLevel} id={id} className={className} />;
}
