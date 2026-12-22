import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { resolveSiteAddress } from './scripts/site-address.mjs';

/**
 * Phase 1: fully static export for GitHub Pages.
 * The public address (origin + base path) comes from scripts/site-address.mjs, which rejects
 * a wrong pair; src/lib/paths.ts reads the checked values (ADR-0027).
 */
const { origin, basePath } = resolveSiteAddress();

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@zarf/content', '@zarf/logger', '@zarf/schemas', '@zarf/storage'],
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_SITE_URL: origin },
};

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');
export default withNextIntl(nextConfig);
