import {
  LOCALES,
  localize,
  type BlogPost,
  type FaqItem,
  type Locale,
  type SiteConfig,
} from '@revion/schemas';
import type { Metadata } from 'next';
import { absoluteUrl, asset } from './paths';

/** Builds canonical + hreflang alternates for a locale-independent path (e.g. "/blog"). */
export function alternates(locale: Locale, path: string): Metadata['alternates'] {
  const clean = path === '/' ? '' : path;
  return {
    canonical: absoluteUrl(`/${locale}${clean}/`),
    languages: Object.fromEntries(LOCALES.map((l) => [l, absoluteUrl(`/${l}${clean}/`)])),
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
    title: opts.title,
    description: opts.description,
    alternates: alternates(opts.locale, opts.path),
    openGraph: {
      type: opts.type ?? 'website',
      title: opts.title,
      description: opts.description,
      locale: opts.locale === 'tr' ? 'tr_TR' : 'en_US',
      url: absoluteUrl(`/${opts.locale}${opts.path === '/' ? '' : opts.path}/`),
      siteName: 'Revion',
      images: [{ url: absoluteUrl('/og-image.png'), width: 1200, height: 630, type: 'image/png' }],
    },
    twitter: { card: 'summary_large_image', title: opts.title, description: opts.description },
  };
}

/** schema.org LocalBusiness for the contact page / home page. */
export function localBusinessJsonLd(site: SiteConfig, locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    name: site.name,
    description: localize(site.description, locale),
    telephone: site.contact.phone,
    ...(site.contact.email ? { email: site.contact.email } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: localize(site.contact.address, locale),
      addressLocality: 'Karacabey',
      addressRegion: 'Bursa',
      postalCode: '16700',
      addressCountry: 'TR',
    },
    ...(site.location.lat !== undefined && site.location.lng !== undefined
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: site.location.lat,
            longitude: site.location.lng,
          },
        }
      : {}),
    sameAs: site.social.filter((s) => s.platform !== 'whatsapp').map((s) => s.url),
    logo: absoluteUrl('/brand/revion-logo-original.png'),
  };
}

export function articleJsonLd(post: BlogPost) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    inLanguage: post.locale,
    author: { '@type': 'Organization', name: post.author },
    publisher: {
      '@type': 'Organization',
      name: 'Revion',
      logo: { '@type': 'ImageObject', url: absoluteUrl('/icon.svg') },
    },
    mainEntityOfPage: absoluteUrl(`/${post.locale}/blog/${post.slug}/`),
  };
}

/** schema.org FAQPage for an accordion of questions. */
export function faqJsonLd(items: FaqItem[], locale: Locale) {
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
