import type { Locale } from '@zarf/schemas';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { StaticRedirect, staticRedirectMetadata, type RedirectTarget } from '@/components/seo/static-redirect';

type Params = Promise<{ locale: Locale }>;

async function target(locale: Locale): Promise<RedirectTarget> {
  const t = await getTranslations({ locale, namespace: 'knowledge' });
  return { locale, path: '/bilgi-merkezi/', label: t('title') };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return staticRedirectMetadata(await target((await params).locale));
}

/** The blog merged into the knowledge centre (ADR-0026). */
export default async function LegacyBlogIndex({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <StaticRedirect {...await target(locale)} />;
}
