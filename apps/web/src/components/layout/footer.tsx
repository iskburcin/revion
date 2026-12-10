import { localize, type Door, type Locale, type SiteConfig } from '@revion/schemas';
import { getTranslations } from 'next-intl/server';
import { Logo } from '@/components/brand/logo';
import { SocialLinks } from '@/components/social/social-links';
import { Container } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';

export async function Footer({ site, doors, locale }: { site: SiteConfig; doors: Door[]; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-border bg-surface">
      <Container className="grid gap-10 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted">{localize(site.description, locale)}</p>
          <p className="mt-2 text-xs tracking-wide text-muted uppercase">{t('builtFor')}</p>
          <SocialLinks links={site.social} className="mt-5" />
        </div>
        <nav aria-label={t('doors')}>
          <h2 className="mb-3 text-sm font-semibold">{t('doors')}</h2>
          <ul className="space-y-2 text-sm text-muted">
            {doors.map((door) => (
              <li key={door.id}>
                <Link href={`/${door.slug}`} className="hover:text-ink">
                  {localize(door.label, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={t('company')}>
          <h2 className="mb-3 text-sm font-semibold">{t('company')}</h2>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link href="/blog" className="hover:text-ink">{nav('blog')}</Link></li>
            <li><Link href="/iletisim" className="hover:text-ink">{nav('contact')}</Link></li>
            <li><Link href="/kvkk" className="hover:text-ink">{t('privacy')}</Link></li>
            <li><a href={`tel:${site.contact.phone.replace(/\s/g, '')}`} className="hover:text-ink">{site.contact.phone}</a></li>
            {site.contact.email && (
              <li><a href={`mailto:${site.contact.email}`} className="break-words hover:text-ink">{site.contact.email}</a></li>
            )}
          </ul>
        </nav>
      </Container>
      <div className="border-t border-border">
        <Container className="py-5 text-xs text-muted">
          © {year} {site.name}. {t('rights')}
        </Container>
      </div>
    </footer>
  );
}
