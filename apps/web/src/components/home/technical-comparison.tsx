import { getTranslations } from 'next-intl/server';
import { COMPARISON_ROWS, ComparisonFigure } from './comparison-figure';

/**
 * "Teknik karşılaştırma" (brief §6.5, brand doc §3 "Materials"): common practice vs
 * system design. The common side always states its right use before its limit, so
 * no material is dismissed wholesale. One row per topic; two columns from `md`.
 */
export async function TechnicalComparison() {
  const t = await getTranslations('home.compare');

  return (
    <div className="mt-10 border-b border-border">
      {COMPARISON_ROWS.map((row) => {
        const titleId = `compare-${row}`;
        return (
          <article key={row} aria-labelledby={titleId} className="grid gap-6 border-t border-border py-8 lg:grid-cols-12 lg:gap-10">
            <h3 id={titleId} className="text-xl leading-snug font-semibold break-words lg:col-span-3">
              {t(`rows.${row}.title`)}
            </h3>
            <div className="grid min-w-0 gap-6 md:grid-cols-2 md:gap-8 lg:col-span-9">
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">{t('common')}</p>
                <div className="mt-3 flex items-start gap-4">
                  <div className="w-24 shrink-0 sm:w-32">
                    <ComparisonFigure row={row} side="common" />
                  </div>
                  <p className="min-w-0 font-medium break-words">{t(`rows.${row}.common`)}</p>
                </div>
                <dl className="mt-4 space-y-3 text-base">
                  <div>
                    <dt className="text-sm font-semibold">{t('use')}</dt>
                    <dd className="text-muted">{t(`rows.${row}.use`)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-semibold">{t('limit')}</dt>
                    <dd className="text-muted">{t(`rows.${row}.limit`)}</dd>
                  </div>
                </dl>
              </div>
              <div className="min-w-0 border-l-2 border-accent pl-4 sm:pl-6">
                <p className="text-xs font-semibold tracking-[0.14em] text-accent uppercase">{t('system')}</p>
                <div className="mt-3 flex items-start gap-4">
                  <div className="w-24 shrink-0 sm:w-32">
                    <ComparisonFigure row={row} side="system" />
                  </div>
                  <p className="min-w-0 font-medium break-words">{t(`rows.${row}.system`)}</p>
                </div>
                <p className="mt-4 text-base">{t(`rows.${row}.systemBody`)}</p>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
