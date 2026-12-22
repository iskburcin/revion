import { LOCALES } from '@zarf/schemas';
import type { MetadataRoute } from 'next';
import { BUILDING_TYPES_PATH, buildingTypePath } from '@/lib/building-types';
import { getContent } from '@/lib/content/static-repository';
import { indexableLegalPaths } from '@/lib/legal-pages';
import { absoluteUrl } from '@/lib/paths';
import { ROUTES } from '@/lib/site-links';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const content = getContent();
  const paths = [
    '',
    '/on-analiz',
    '/bilgi-merkezi',
    '/sss',
    // Corporate/legal pages only once lawyer-approved: drafts are noindex (Z7, ADR-0024).
    ...indexableLegalPaths(),
    ...content.listDoors().map((d) => `/${d.slug}`),
    ROUTES.howWeWork,
    ROUTES.systems,
    BUILDING_TYPES_PATH,
    ...content.listBuildingTypes().map(buildingTypePath),
  ];
  const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap[number] => ({
    url: absoluteUrl(`/tr${path}/`),
    ...(lastModified ? { lastModified } : {}),
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, absoluteUrl(`/${l}${path}/`)])) },
  });
  return [
    ...paths.map((p) => entry(p)),
    ...content.listPosts('tr').map((post) => entry(`/bilgi-merkezi/${post.slug}`, post.publishedAt)),
  ];
}
