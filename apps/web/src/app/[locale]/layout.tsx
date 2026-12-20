import { isLocale, localize, type Locale } from '@zarf/schemas';
import type { Metadata, Viewport } from 'next';
import { Anton, Fraunces, Inter } from 'next/font/google';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { MobileActionBar } from '@/components/layout/mobile-action-bar';
import { ServiceWorkerManager } from '@/components/pwa/service-worker';
import { WhatsAppButton } from '@/components/social/whatsapp-button';
import { routing } from '@/i18n/routing';
import { getContent } from '@/lib/content/static-repository';
import { asset } from '@/lib/paths';
import { pageMetadata } from '@/lib/seo';

// Fonts are downloaded at build time and self-hosted (no runtime Google requests).
const inter = Inter({ subsets: ['latin', 'latin-ext'], variable: '--font-inter', display: 'swap' });
const fraunces = Fraunces({ subsets: ['latin', 'latin-ext'], variable: '--font-fraunces', display: 'swap' });
// Logo wordmark only (heavy condensed, matches the official ZARF Akustik logo).
const anton = Anton({ weight: '400', subsets: ['latin', 'latin-ext'], variable: '--font-anton', display: 'swap' });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f4ef' },
    { media: '(prefers-color-scheme: dark)', color: '#0c0e11' },
  ],
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    ...pageMetadata({ locale: locale as Locale, path: '/', title: t('title'), description: t('description') }),
    title: { default: t('title'), template: '%s · ZARF Akustik' },
    manifest: asset('/manifest.webmanifest'),
    icons: { icon: asset('/icon.svg'), apple: asset('/icon.svg') },
    referrer: 'strict-origin-when-cross-origin',
  };
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const messages = await getMessages();
  const content = getContent();
  const site = content.getSiteConfig();
  const t = await getTranslations({ locale, namespace: 'whatsapp' });

  return (
    <html lang={locale} suppressHydrationWarning className={`${inter.variable} ${fraunces.variable} ${anton.variable}`}>
      <body className="min-h-screen antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <NextIntlClientProvider locale={locale} messages={messages}>
            <Header
              solutions={content.listDoors().map((door) => ({
                id: door.id,
                slug: door.slug,
                icon: door.icon,
                label: localize(door.label, locale),
                teaser: localize(door.teaser, locale),
              }))}
            />
            <main id="main" tabIndex={-1} className="outline-none">
              {children}
            </main>
            <Footer site={site} doors={content.listDoors()} locale={locale} flags={content.getContentFlags()} />
            <MobileActionBar whatsapp={site.contact.whatsapp} doorSlugs={content.listDoors().map((d) => d.slug)} />
            <WhatsAppButton number={site.contact.whatsapp} message={t('message')} label={t('label')} />
            <ServiceWorkerManager />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
