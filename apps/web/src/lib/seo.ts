import {
  DEFAULT_LOCALE,
  LOCALES,
  localize,
  type BlogPost,
  type FaqItem,
  type Locale,
  type ServiceArea,
  type SiteConfig,
} from '@zarf/schemas';
import type { Metadata } from 'next';
import { absoluteUrl, articlePath, asset } from './paths';

const SITE_NAME = 'ZARF Akustik';
/** Search results cut titles at about this length. */
const TITLE_MAX = 65;

/** hreflang addresses of a locale-independent path (`''` = home); `x-default` is Turkish. */
export function languageUrls(path: string): Record<string, string> {
  const url = (locale: Locale) => absoluteUrl(`/${locale}${path}/`);
  return { ...Object.fromEntries(LOCALES.map((l) => [l, url(l)])), 'x-default': url(DEFAULT_LOCALE) };
}

/** Builds canonical + hreflang alternates for a locale-independent path (e.g. "/sss"). */
export function alternates(locale: Locale, path: string): Metadata['alternates'] {
  const clean = path === '/' ? '' : path;
  return {
    canonical: absoluteUrl(`/${locale}${clean}/`),
    languages: languageUrls(clean),
  };
}

export function pageMetadata(opts: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  type?: 'website' | 'article';
}): Metadata {
  return {
    // The layout appends the brand name; a title that would get too long goes without it.
    title: `${opts.title} · ${SITE_NAME}`.length > TITLE_MAX ? { absolute: opts.title } : opts.title,
    description: opts.description,
    alternates: alternates(opts.locale, opts.path),
    openGraph: {
      type: opts.type ?? 'website',
      title: opts.title,
      description: opts.description,
      locale: opts.locale === 'tr' ? 'tr_TR' : 'en_US',
      url: absoluteUrl(`/${opts.locale}${opts.path === '/' ? '' : opts.path}/`),
      siteName: SITE_NAME,
      images: [{ url: absoluteUrl('/og-image.png'), width: 1200, height: 630, type: 'image/png', alt: SITE_NAME }],
    },
    twitter: { card: 'summary_large_image', title: opts.title, description: opts.description },
  };
}

/**
 * "Street…, 16700 Karacabey / Bursa" → PostalAddress parts. An address in another shape
 * stays whole in `streetAddress`: nothing is guessed.
 */
export function postalAddress(address: string) {
  const match = /^(.+?),\s*(\d{5})\s+([^/,]+?)\s*\/\s*([^/,]+)$/.exec(address.trim());
  const [, streetAddress = address, postalCode, addressLocality, addressRegion] = match ?? [];
  return {
    '@type': 'PostalAddress',
    streetAddress,
    ...(match ? { postalCode, addressLocality, addressRegion } : {}),
    addressCountry: 'TR',
  };
}

/**
 * schema.org LocalBusiness for the home and contact pages: one entity (`@id`), confirmed facts
 * only (ADR-0027). Left out until the owner confirms them: opening hours, coordinates without a
 * pin, `sameAs` (the social accounts still carry the old name), price range and ratings.
 */
export function localBusinessJsonLd(site: SiteConfig, serviceArea: ServiceArea, locale: Locale) {
  const { lat, lng } = site.location;
  return {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    '@id': absoluteUrl('/#business'),
    name: site.name,
    legalName: site.legalName,
    description: localize(site.description, locale),
    url: absoluteUrl(`/${locale}/`),
    logo: absoluteUrl('/icon.svg'),
    image: absoluteUrl('/og-image.png'),
    telephone: site.contact.phone,
    ...(site.contact.email ? { email: site.contact.email } : {}),
    ...(site.company.taxNumber ? { taxID: site.company.taxNumber } : {}),
    address: postalAddress(localize(site.contact.address, DEFAULT_LOCALE)),
    areaServed: serviceArea.provinces.map((name) => ({ '@type': 'AdministrativeArea', name })),
    ...(lat !== undefined && lng !== undefined ? { geo: { '@type': 'GeoCoordinates', latitude: lat, longitude: lng } } : {}),
  };
}

/** schema.org BreadcrumbList; `path` is locale-relative with slashes (`/yapi-tipleri/`). */
export function breadcrumbJsonLd(locale: Locale, items: readonly { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(`/${locale}${item.path}`),
    })),
  };
}

export function articleJsonLd(post: BlogPost) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.seo.description ?? post.excerpt,
    datePublished: post.publishedAt,
    inLanguage: post.locale,
    author: { '@type': 'Organization', name: post.author },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: { '@type': 'ImageObject', url: absoluteUrl('/icon.svg') },
    },
    image: absoluteUrl('/og-image.png'),
    mainEntityOfPage: absoluteUrl(`/${post.locale}${articlePath(post.slug)}`),
  };
}

/** schema.org FAQPage. Emit each question on one page only (ADR-0026). */
export function faqJsonLd(items: readonly Pick<FaqItem, 'question' | 'answer'>[], locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: locale,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: localize(item.question, locale),
      acceptedAnswer: { '@type': 'Answer', text: localize(item.answer, locale) },
    })),
  };
}

/** Serialises JSON-LD safely for a <script> tag (escapes "<" to prevent breakout). */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export { asset };
