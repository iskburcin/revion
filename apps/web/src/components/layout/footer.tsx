import {
  DEFAULT_CONTENT_FLAGS,
  LEGAL_PAGE_SLUGS,
  localize,
  readContentFlags,
  type ContentFlagReader,
  type Door,
  type LegalPageSlug,
  type Locale,
  type SiteConfig,
} from '@zarf/schemas';
import { MapPin, MessageCircle, Phone, Mail } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Logo } from '@/components/brand/logo';
import { PaymentBadges } from '@/components/layout/payment-badges';
import { SocialLinks } from '@/components/social/social-links';
import { Container } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { legalPagePath, ROUTES, whatsappHref } from '@/lib/site-links';

/**
 * Site footer (brief v3 §4.12; plan §4 + Z7, ADR-0024):
 *  - brand block: real phone, WhatsApp, e-mail (only once the domain e-mail exists), centre;
 *  - "Çözümler" (doors) and "Keşfedin" columns;
 *  - "Kurumsal" column: all nine corporate/legal pages (virtual-POS requirement, plan §6);
 *  - company block: legal name, tax office, VKN (only when set), address, phone, e-mail;
 *  - payment badge area, hidden until `payments.badgesEnabled` (brand doc §6).
 */
export async function Footer({
  site,
  doors,
  locale,
  flags = readContentFlags(DEFAULT_CONTENT_FLAGS),
  legalSlugs = LEGAL_PAGE_SLUGS,
}: {
  site: SiteConfig;
  doors: Door[];
  locale: Locale;
  /** Content flags (payment badge slot, off by default). */
  flags?: ContentFlagReader;
  /** Corporate/legal pages in footer order (from the content repository). */
  legalSlugs?: readonly LegalPageSlug[];
}) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  const legal = await getTranslations({ locale, namespace: 'legal.footer' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const wa = await getTranslations({ locale, namespace: 'whatsapp' });
  const year = new Date().getFullYear();
  const linkClass = 'inline-flex min-h-11 items-center hover:text-ink sm:min-h-0 sm:py-1';
  const { company, contact } = site;

  const explore = [
    { href: ROUTES.preAnalysis, label: nav('cta') },
    { href: ROUTES.buildingTypes, label: nav('buildingTypes') },
    { href: ROUTES.howWeWork, label: nav('howWeWork') },
    { href: ROUTES.knowledge, label: nav('knowledge') },
    { href: ROUTES.blog, label: nav('blog') },
    { href: ROUTES.serviceAreas, label: t('serviceAreas') },
  ];
  const corporate = legalSlugs.map((slug) => ({ href: legalPagePath(slug), label: legal(`links.${slug}`) }));

  return (
    <footer className="mt-20 border-t border-border bg-surface">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted">{localize(site.description, locale)}</p>
          <ul className="mt-5 space-y-1 text-sm text-muted">
            <li>
              <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className={`${linkClass} gap-2`}>
                <Phone className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                {contact.phone}
              </a>
            </li>
            <li>
              <a href={whatsappHref(contact.whatsapp, wa('message'))} target="_blank" rel="noopener noreferrer" className={`${linkClass} gap-2`}>
                <MessageCircle className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                {wa('label')}
              </a>
            </li>
            {contact.email && (
              <li>
                <a href={`mailto:${contact.email}`} className={`${linkClass} gap-2 break-all`}>
                  <Mail className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {contact.email}
                </a>
              </li>
            )}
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
        <nav aria-label={legal('corporate')} data-testid="footer-corporate">
          <h2 className="mb-3 text-sm font-semibold">{legal('corporate')}</h2>
          <ul className="space-y-1 text-sm text-muted">
            {corporate.map((item) => (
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
          <address aria-label={legal('companyLabel')} data-testid="footer-company" className="not-italic">
            <p className="break-words">
              <span className="font-semibold text-ink">{site.legalName}</span>
              {' · '}
              {legal('taxOffice', { office: company.taxOffice })}
              {company.taxNumber && (
                <>
                  {' · '}
                  {legal('vkn', { vkn: company.taxNumber })}
                </>
              )}
            </p>
            <p className="mt-1 break-words">
              {localize(contact.address, locale)}
              {' · '}
              {contact.phone}
              {contact.email && (
                <>
                  {' · '}
                  {contact.email}
                </>
              )}
            </p>
          </address>
          <p className="mt-3">
            © {year} {site.name}. {t('rights')}
          </p>
          <PaymentBadges flags={flags} />
        </Container>
      </div>
    </footer>
  );
}
