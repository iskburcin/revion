import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

/**
 * Phase 1: fully static export for GitHub Pages.
 * NEXT_PUBLIC_BASE_PATH is "/revion" on github.io and "" on a custom domain.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@revion/content', '@revion/logger', '@revion/schemas', '@revion/storage'],
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');
export default withNextIntl(nextConfig);
