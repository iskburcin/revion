import { DEFAULT_CONTENT_FLAGS, localize, readContentFlags, type ContentFlagReader, type Door, type Locale, type SiteConfig } from '@zarf/schemas';
import { MapPin, MessageCircle, Phone, Mail } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Logo } from '@/components/brand/logo';
import { PaymentBadges } from '@/components/layout/payment-badges';
import { SocialLinks } from '@/components/social/social-links';
import { Container } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { ROUTES, whatsappHref } from '@/lib/site-links';

/**
 * Site footer (brief v3 §4.12): real phone, WhatsApp, e-mail (once supplied),
 * centre and service area, KVKK, the real social accounts only. "Hizmet bölgeleri"
 * lives here rather than in the top menu (client question S38 default).
 */
export async function Footer({
  site,
  doors,
  locale,
  flags = readContentFlags(DEFAULT_CONTENT_FLAGS),
}: {
  site: SiteConfig;
  doors: Door[];
  locale: Locale;
  /** Content flags (payment badge slot, off by default). */
  flags?: ContentFlagReader;
}) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const wa = await getTranslations({ locale, namespace: 'whatsapp' });
  const year = new Date().getFullYear();
  const linkClass = 'inline-flex min-h-11 items-center hover:text-ink sm:min-h-0 sm:py-1';

  const explore = [
    { href: ROUTES.buildingTypes, label: nav('buildingTypes') },
    { href: ROUTES.howWeWork, label: nav('howWeWork') },
    { href: ROUTES.knowledge, label: nav('knowledge') },
    { href: ROUTES.blog, label: nav('blog') },
    { href: ROUTES.serviceAreas, label: t('serviceAreas') },
    ...(ROUTES.about ? [{ href: ROUTES.about, label: t('about') }] : []),
  ];
  const company = [
    { href: ROUTES.preAnalysis, label: nav('cta') },
    { href: ROUTES.contact, label: nav('contact') },
    { href: ROUTES.privacy, label: t('privacy') },
  ];

  return (
    <footer className="mt-20 border-t border-border bg-surface">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted">{localize(site.description, locale)}</p>
          <ul className="mt-5 space-y-1 text-sm text-muted">
            <li>
              <a href={`tel:${site.contact.phone.replace(/\s/g, '')}`} className={`${linkClass} gap-2`}>
                <Phone className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                {site.contact.phone}
              </a>
            </li>
            <li>
              <a href={whatsappHref(site.contact.whatsapp, wa('message'))} target="_blank" rel="noopener noreferrer" className={`${linkClass} gap-2`}>
                <MessageCircle className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                {wa('label')}
              </a>
            </li>
            {site.contact.email && (
              <li>
                <a href={`mailto:${site.contact.email}`} className={`${linkClass} gap-2 break-all`}>
                  <Mail className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {site.contact.email}
                </a>
              </li>
            )}
            {/* TODO(client S4): full address vs. centre + service area only; the full address is on the contact page. */}
            <li className="flex gap-2 py-1">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>{t('centre')}</span>
            </li>
          </ul>
          <SocialLinks links={site.social} className="mt-5" />
        </div>
        <nav aria-label={t('doors')}>
          <h2 className="mb-3 text-sm font-semibold">{t('doors')}</h2>
          <ul className="space-y-1 text-sm text-muted">
            {doors.map((door) => (
              <li key={door.id}>
                <Link href={`/${door.slug}`} className={linkClass}>
                  {localize(door.label, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={t('explore')}>
          <h2 className="mb-3 text-sm font-semibold">{t('explore')}</h2>
          <ul className="space-y-1 text-sm text-muted">
            {explore.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={t('company')}>
          <h2 className="mb-3 text-sm font-semibold">{t('company')}</h2>
          <ul className="space-y-1 text-sm text-muted">
            {company.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
      <div className="border-t border-border">
        <Container className="py-5 text-xs text-muted">
          © {year} {site.name}. {t('rights')}
          <PaymentBadges flags={flags} />
        </Container>
      </div>
    </footer>
  );
}
