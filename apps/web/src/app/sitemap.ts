import { LOCALES } from '@revion/schemas';
import type { MetadataRoute } from 'next';
import { getContent } from '@/lib/content/static-repository';
import { absoluteUrl } from '@/lib/paths';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const content = getContent();
  const paths = ['', '/on-analiz', '/bilgi-merkezi', '/blog', '/iletisim', '/kvkk', ...content.listDoors().map((d) => `/${d.slug}`)];
  const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap[number] => ({
    url: absoluteUrl(`/tr${path}/`),
    ...(lastModified ? { lastModified } : {}),
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, absoluteUrl(`/${l}${path}/`)])) },
  });
  return [
    ...paths.map((p) => entry(p)),
    ...content.listPosts('tr').map((post) => entry(`/blog/${post.slug}`, post.publishedAt)),
  ];
}
