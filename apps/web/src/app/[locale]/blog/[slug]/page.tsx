import { LOCALES, type Locale } from '@zarf/schemas';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { StaticRedirect, staticRedirectMetadata, type RedirectTarget } from '@/components/seo/static-redirect';
import { getContent } from '@/lib/content/static-repository';
import { articlePath } from '@/lib/paths';

type Params = Promise<{ locale: Locale; slug: string }>;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => getContent().listLegacyPostSlugs().map((slug) => ({ locale, slug })));
}

function target(locale: Locale, legacySlug: string): RedirectTarget | undefined {
  const content = getContent();
  const slug = content.getPostRedirect(legacySlug);
  const post = slug ? content.getPost(locale, slug) : undefined;
  return post && { locale, path: articlePath(post.slug), label: post.title };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const to = target(locale, slug);
  return to ? staticRedirectMetadata(to) : {};
}

/** Retired blog post URL → the article that took over its content (ADR-0026). */
export default async function LegacyBlogPost({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const to = target(locale, slug);
  if (!to) notFound();
  return <StaticRedirect {...to} />;
}
