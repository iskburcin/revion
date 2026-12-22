import { localize, type Door, type Locale } from '@zarf/schemas';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { ComparisonFigure } from './comparison-figure';

/**
 * The three service areas (brand doc §5.2, brief §6.2). Doors come sorted by
 * `order`; the first one (Mekanik ve Endüstriyel) is the widest and most prominent
 * column (half the grid from `lg`, accent rule, larger type, a small drawing).
 * Hairline-ruled columns, not repeated cards.
 */
export async function ServiceAreas({ doors, locale }: { doors: Door[]; locale: Locale }) {
  const t = await getTranslations('home.services');
  const [lead, ...rest] = doors;
  if (!lead) return null;

  return (
    <div className="mt-10 grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8 xl:gap-10">
      <ServiceBlock door={lead} index={1} locale={locale} more={t('more')} moreLabel={t('moreLabel', { door: localize(lead.label, locale) })} lead />
      {rest.map((door, i) => (
        <ServiceBlock
          key={door.id}
          door={door}
          index={i + 2}
          locale={locale}
          more={t('more')}
          moreLabel={t('moreLabel', { door: localize(door.label, locale) })}
        />
      ))}
    </div>
  );
}

function ServiceBlock({
  door,
  index,
  locale,
  more,
  moreLabel,
  lead = false,
}: {
  door: Door;
  index: number;
  locale: Locale;
  more: string;
  moreLabel: string;
  lead?: boolean;
}) {
  const titleId = `service-${door.id}`;
  return (
    <article aria-labelledby={titleId} className={cn('flex min-w-0 flex-col border-t pt-5', lead ? 'border-t-4 border-accent md:col-span-2 lg:col-span-6' : 'border-t-2 border-border-strong lg:col-span-3')}>
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0">
          <p aria-hidden="true" className="text-sm font-semibold text-accent tabular-nums">
            {String(index).padStart(2, '0')}
          </p>
          <h3 id={titleId} className={cn('mt-2 font-display leading-tight break-words', lead ? 'text-3xl sm:text-4xl' : 'text-2xl lg:text-xl xl:text-2xl')}>
            {localize(door.label, locale)}
          </h3>
        </div>
        {lead && (
          <div className="hidden w-32 shrink-0 sm:block lg:w-28 xl:w-36">
            <ComparisonFigure row="base" side="system" idPrefix="svc" />
          </div>
        )}
      </div>
      <p className={cn('mt-3 max-w-2xl text-muted', lead ? 'text-base sm:text-lg' : 'text-base')}>{localize(door.teaser, locale)}</p>
      <ul className={cn('mt-5 grid flex-1 content-start gap-x-8 border-t border-border', lead && 'sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2')}>
        {door.scope.map((item) => (
          <li key={item.tr} className="flex gap-3 border-b border-border py-2.5 text-base break-words">
            <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-accent" />
            {localize(item, locale)}
          </li>
        ))}
      </ul>
      <Link
        href={`/${door.slug}/`}
        aria-label={moreLabel}
        className="group mt-5 inline-flex min-h-11 w-fit items-center gap-2 font-medium text-accent hover:underline"
      >
        {more}
        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" aria-hidden="true" />
      </Link>
    </article>
  );
}
