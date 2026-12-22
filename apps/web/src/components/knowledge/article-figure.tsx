import { getTranslations } from 'next-intl/server';
import { ComparisonFigure, type ComparisonRow } from '@/components/home/comparison-figure';

/** Articles that share a drawing with the home page comparison (common practice vs system). */
export const ARTICLE_FIGURES: Readonly<Record<string, ComparisonRow>> = {
  'akustik-sunger-ses-yalitimi-farki': 'foam',
  'kutle-yay-kutle-sistemi': 'wall',
  'boru-tesisatinda-titresim-ve-ses': 'fixing',
  'makine-kaidesi-yayli-izolator-secimi': 'base',
};

/** Two schematic drawings side by side, with the captions of the home page comparison. */
export async function ArticleFigure({ slug }: { slug: string }) {
  const row = Object.hasOwn(ARTICLE_FIGURES, slug) ? ARTICLE_FIGURES[slug] : undefined;
  if (!row) return null;
  const t = await getTranslations('home.compare');
  return (
    <div className="mb-8 grid grid-cols-1 gap-6 border-y border-border py-6 sm:grid-cols-2">
      {(['common', 'system'] as const).map((side) => (
        <figure key={side} className="min-w-0">
          <ComparisonFigure row={row} side={side} idPrefix="article" />
          <figcaption className="mt-3 text-sm break-words">
            <span className={side === 'system' ? 'block font-semibold text-accent' : 'block font-semibold text-muted'}>{t(side)}</span>
            {t(`rows.${row}.${side}`)}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
