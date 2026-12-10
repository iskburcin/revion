import { LOCALES, localize, type BuildingType, type BuildingTypePage, type Locale } from '@revion/schemas';
import type { ContentRepository } from './content/repository';

/**
 * URL helpers and view models for the building-type pages (brief v3 §6, ADR-0014).
 * Other modules (menu, door pages, finder) link through these so the slugs live in
 * one place.
 */

/** Index page of the building-type section. */
export const BUILDING_TYPES_PATH = '/yapi-tipleri';

/** Locale-independent path of one building-type page, e.g. "/yapi-tipleri/hafif-celik". */
export function buildingTypePath(page: Pick<BuildingTypePage, 'slug'>): string {
  return `${BUILDING_TYPES_PATH}/${page.slug}`;
}

/**
 * Link to the pre-analysis form with the building type pre-filled (`?yapi=<key>`).
 * "unknown" is not passed on: the form treats "Bilmiyorum" as empty (ADR-0013).
 */
export function preAnalysisHref(buildingType?: BuildingType): { pathname: '/on-analiz'; query?: { yapi: string } } {
  return buildingType && buildingType !== 'unknown'
    ? { pathname: '/on-analiz', query: { yapi: buildingType } }
    : { pathname: '/on-analiz' };
}

/** `generateStaticParams` for /[locale]/yapi-tipleri/[slug]: every page in every locale. */
export function buildingTypeStaticParams(content: Pick<ContentRepository, 'listBuildingTypes'>) {
  const pages = content.listBuildingTypes();
  return LOCALES.flatMap((locale) => pages.map((page) => ({ locale, slug: page.slug })));
}

/** One row of the "Yapı sisteminize göre yalıtım yaklaşımı" matrix (brief §5.3). */
export interface BuildingTypeMatrixRow {
  readonly id: BuildingTypePage['id'];
  readonly label: string;
  readonly problem: string;
  readonly approach: string;
  /** Locale-independent path of the detail page. */
  readonly href: string;
}

export function toMatrixRows(
  pages: readonly BuildingTypePage[],
  labels: Record<BuildingType, { tr: string; en: string }>,
  locale: Locale,
): BuildingTypeMatrixRow[] {
  return pages.map((page) => ({
    id: page.id,
    label: localize(labels[page.id], locale),
    problem: localize(page.summary.problem, locale),
    approach: localize(page.summary.approach, locale),
    href: buildingTypePath(page),
  }));
}
