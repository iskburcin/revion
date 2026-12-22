import { localize, type Locale, type SiteConfig } from '@zarf/schemas';
import { getTranslations } from 'next-intl/server';

/**
 * Firma künyesi (Z7; virtual-POS check, plan §6): rendered from the site identity, so the
 * VKN, e-mail and domain appear as soon as the owner sets them (Z-S1, Z-S3). The VKN row
 * says "to be added" until then; e-mail and web rows stay hidden until they exist.
 */
export async function CompanyRegister({ site, locale }: { site: SiteConfig; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'legal.register' });
  const { company, contact } = site;
  const rows: [string, string][] = [
    [t('legalName'), site.legalName],
    [t('type'), t('typeValue')],
    [t('taxOffice'), t('taxOfficeValue', { office: company.taxOffice })],
    [t('vkn'), company.taxNumber ?? t('vknPending')],
    [t('address'), localize(contact.address, locale)],
    [t('phone'), contact.phone],
    ...(contact.email ? ([[t('email'), contact.email]] as [string, string][]) : []),
    ...(company.domain ? ([[t('web'), company.domain]] as [string, string][]) : []),
    [t('activity'), localize(site.activity, locale)],
  ];
  return (
    <section aria-labelledby="company-register-title" className="mt-12" data-testid="company-register">
      <h2 id="company-register-title" className="font-display text-2xl sm:text-3xl">
        {t('title')}
      </h2>
      <dl className="mt-5 divide-y divide-border rounded-2xl border border-border bg-surface">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:gap-4">
            <dt className="text-sm font-semibold text-muted">{label}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
