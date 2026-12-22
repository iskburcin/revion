import { isLocale, localize, type Locale } from '@zarf/schemas';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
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

// One family (ADR-0020), downloaded at build time and self-hosted (no runtime
// Google requests). The optical-size axis gives headings Inter's display cut.
const inter = Inter({ subsets: ['latin', 'latin-ext'], axes: ['opsz'], variable: '--font-inter', display: 'swap' });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: [
    // Paper / night backgrounds (globals.css --bg, @zarf/content/brand brandColors).
    { media: '(prefers-color-scheme: light)', color: '#f4f2ed' },
    { media: '(prefers-color-scheme: dark)', color: '#111113' },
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
    <html lang={locale} suppressHydrationWarning className={inter.variable}>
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
            <Footer
              site={site}
              doors={content.listDoors()}
              locale={locale}
              flags={content.getContentFlags()}
              legalSlugs={content.listLegalPages().map((page) => page.slug)}
            />
            <MobileActionBar whatsapp={site.contact.whatsapp} doorSlugs={content.listDoors().map((d) => d.slug)} />
            <WhatsAppButton number={site.contact.whatsapp} message={t('message')} label={t('label')} />
            <ServiceWorkerManager />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
