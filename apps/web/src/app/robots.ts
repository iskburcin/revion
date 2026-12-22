import { LOCALES } from '@zarf/schemas';
import type { MetadataRoute } from 'next';
import { absoluteUrl, asset } from '@/lib/paths';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: LOCALES.map((locale) => asset(`/${locale}/offline/`)) }],
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
