/**
 * Z7 — corporate/legal pages, footer and payment flags (ADR-0024).
 * Presence: nine pages, one route each, one H1, linked from the footer.
 * Flags: payment sentences and badges render only with their content flag.
 * Fail-closed: no TODO note, HTML comment, token or unknown flag reaches the page.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen, within } from '@testing-library/react';
import { LEGAL_PAGE_SLUGS, LOCALES, localize, readContentFlags, type Locale, type SiteConfig } from '@zarf/schemas';
import { createTranslator, NextIntlClientProvider } from 'next-intl';
import type { ReactElement, ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import en from '../messages/en.json';
import tr from '../messages/tr.json';
import { LegalArticle } from '@/components/legal/legal-article';
import { CompanyRegister } from '@/components/legal/company-register';
import { Footer } from '@/components/layout/footer';
import { StaticContentRepository } from '@/lib/content/static-repository';
import { LegalBodyError, legalBodyContext, legalHrefResolver, resolveLegalBody, type LegalBodyContext } from '@/lib/legal-body';
import { Markdown, parseBlocks } from '@/lib/markdown';

const MESSAGES = { tr, en } as const;

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock('next-intl/server', () => ({
  getTranslations: async ({ locale, namespace }: { locale: Locale; namespace?: string }) =>
    createTranslator({ locale, messages: MESSAGES[locale] as never, namespace: namespace as never }),
}));

const content = new StaticContentRepository();
const site = content.getSiteConfig();
const flagsOff = readContentFlags(null);
const flagsOn = { paymentBadges: true, installments: true, accreditedPartner: null };

const withIdentity = (overrides: Partial<SiteConfig['company']>, email?: string): SiteConfig => ({
  ...site,
  company: { ...site.company, ...overrides },
  contact: { ...site.contact, ...(email ? { email } : {}) },
});
const fullSite = withIdentity({ taxNumber: '1234567890', domain: 'www.zarfakustik.com' }, 'info@zarfakustik.com');

const renderIntl = (ui: ReactElement, locale: Locale = 'tr') =>
  render(
    <NextIntlClientProvider locale={locale} messages={MESSAGES[locale]}>
      {ui}
    </NextIntlClientProvider>,
  );

describe('legal pages: presence (plan §4, Z7)', () => {
  const APP = join(__dirname, '..', 'src', 'app', '[locale]');

  it('has nine draft pages in footer order, each with its own route folder', () => {
    const pages = content.listLegalPages();
    expect(pages.map((p) => p.slug)).toEqual([...LEGAL_PAGE_SLUGS]);
    for (const page of pages) {
      expect(page.reviewStatus).toBe('draft');
      const route = join(APP, page.slug, 'page.tsx');
      expect(existsSync(route), `missing route ${page.slug}`).toBe(true);
      const source = readFileSync(route, 'utf8');
      expect(source).toMatch(new RegExp(`SLUG = '${page.slug}'`));
      expect(source).toContain('legalPageMetadata');
    }
  });

  it.each(LEGAL_PAGE_SLUGS.flatMap((slug) => LOCALES.map((locale) => [slug, locale] as const)))(
    '%s (%s) renders exactly one H1 (its title) and the draft notice',
    async (slug, locale) => {
      const page = content.getLegalPage(slug)!;
      renderIntl(await LegalArticle({ page, site, flags: flagsOff, locale }), locale);
      const h1s = screen.getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0]).toHaveTextContent(localize(page.title, locale));
      expect(screen.getByTestId('legal-draft-notice')).toHaveTextContent(locale === 'tr' ? 'Taslak — hukuki inceleme bekleniyor' : 'Draft');
      expect(document.body.textContent).not.toMatch(/TODO|<!--|\{\{|if:/);
    },
  );

  it('hides the draft notice once a page is lawyer-approved', async () => {
    const page = { ...content.getLegalPage('gizlilik')!, reviewStatus: 'lawyer-approved' as const, effectiveDate: '2027-01-01' };
    renderIntl(await LegalArticle({ page, site, flags: flagsOff, locale: 'tr' }));
    expect(screen.queryByTestId('legal-draft-notice')).toBeNull();
    expect(screen.getByText(/Yürürlük tarihi: 2027-01-01/)).toBeInTheDocument();
  });

  it('rewrites internal links to base path + locale', async () => {
    const page = content.getLegalPage('hizmet-ve-odeme-sureci')!;
    renderIntl(await LegalArticle({ page, site, flags: flagsOff, locale: 'tr' }));
    expect(screen.getByRole('link', { name: 'Ön Bilgilendirme Formu' })).toHaveAttribute('href', '/tr/on-bilgilendirme-formu/');
  });
});

describe('legal bodies: fail-closed resolver', () => {
  const ctxs: [string, LegalBodyContext][] = LOCALES.flatMap((locale) => [
    [`${locale} flags off, no identity`, legalBodyContext(site, flagsOff, locale)],
    [`${locale} flags on, full identity`, legalBodyContext(fullSite, flagsOn, locale)],
  ]);

  it.each(ctxs)('resolves every page cleanly (%s)', (_, ctx) => {
    for (const page of content.listLegalPages()) {
      for (const locale of LOCALES) {
        const text = resolveLegalBody(localize(page.body, locale), ctx);
        expect(text, page.slug).not.toMatch(/TODO|<!--|-->|\{\{|if:/);
      }
    }
  });

  it('keeps payment sentences out while the flags are off, and shows them per flag', () => {
    const body = content.getLegalPage('hizmet-ve-odeme-sureci')!.body.tr;
    const off = resolveLegalBody(body, legalBodyContext(site, flagsOff, 'tr'));
    expect(off).not.toMatch(/taksit|Visa|Mastercard|Troy|SSL/i);
    const badges = resolveLegalBody(body, legalBodyContext(site, { paymentBadges: true, installments: false }, 'tr'));
    expect(badges).toMatch(/Visa, Mastercard, Troy/);
    expect(badges).not.toMatch(/taksit/i);
    const both = resolveLegalBody(body, legalBodyContext(site, flagsOn, 'tr'));
    expect(both).toMatch(/taksitli ödeme/);
    for (const page of content.listLegalPages()) {
      for (const locale of LOCALES) {
        expect(resolveLegalBody(localize(page.body, locale), legalBodyContext(site, flagsOff, locale)), page.slug).not.toMatch(
          /taksit|instalment|Visa|256-bit/i,
        );
      }
    }
  });

  it('shows e-mail, domain and VKN only once they are set', () => {
    const kvkk = content.getLegalPage('kvkk')!.body.tr;
    expect(resolveLegalBody(kvkk, legalBodyContext(site, flagsOff, 'tr'))).not.toContain('@');
    expect(resolveLegalBody(kvkk, legalBodyContext(fullSite, flagsOff, 'tr'))).toContain('info@zarfakustik.com');
    const contract = content.getLegalPage('mesafeli-hizmet-sozlesmesi')!.body.tr;
    expect(resolveLegalBody(contract, legalBodyContext(site, flagsOff, 'tr'))).toContain('Karacabey V.D. / (eklenecek)');
    expect(resolveLegalBody(contract, legalBodyContext(fullSite, flagsOff, 'tr'))).toContain('Karacabey V.D. / 1234567890');
  });

  it('describes where form data really goes: device only without an API, server with one (Z9)', () => {
    for (const slug of ['kvkk', 'gizlilik'] as const) {
      for (const locale of LOCALES) {
        const body = localize(content.getLegalPage(slug)!.body, locale);
        const device = resolveLegalBody(body, legalBodyContext(site, flagsOff, locale, false));
        const server = resolveLegalBody(body, legalBodyContext(site, flagsOff, locale, true));
        expect(device, `${slug} ${locale}`).not.toMatch(/Türkiye'deki\*{0,2} sunucu|stored on servers in Türkiye|veritabanında şifre|dosya taraması/);
        expect(device, `${slug} ${locale}`).toMatch(/sunucumuza \**gönderilmez|not sent to our server/);
        expect(server, `${slug} ${locale}`).toMatch(/Türkiye'deki\*{0,2} sunucu|servers in Türkiye/);
        expect(server, `${slug} ${locale}`).not.toMatch(/sunucumuza \**gönderilmez|not sent to our server/);
        expect(device).toContain('GitHub, Inc.');
      }
    }
  });

  it('keeps legal notes out of the public repo: only `if:` markers and numbered TODO markers (ADR-0028)', () => {
    for (const page of content.listLegalPages()) {
      for (const locale of LOCALES) {
        for (const [comment] of localize(page.body, locale).matchAll(/<!--[\s\S]*?-->/g))
          expect(comment, page.slug).toMatch(/^<!-- (\/?if:[A-Za-z]+|TODO\((abi|hukuk|dev)(\/(abi|hukuk|dev))?\) N\d{2}) -->$/);
      }
    }
  });

  const ctx = legalBodyContext(site, flagsOff, 'tr');
  it.each([
    ['an unknown flag', '<!-- if:turkak -->x<!-- /if:turkak -->', /unknown legal-body flag/],
    ['an unclosed block', '<!-- if:paymentBadges -->x', /unclosed/],
    ['a nested block', '<!-- if:email --><!-- if:vkn -->x<!-- /if:vkn --><!-- /if:email -->', /nested/],
    ['a stray closing marker', 'x<!-- /if:email -->', /unexpected/],
    ['an unknown token', '{{iban}}', /unknown legal-body token/],
    ['an unset token outside its block', 'Mail: {{email}}', /has no value/],
    ['an unterminated comment', 'x <!-- TODO(abi) never closed', /unterminated|TODO/],
    ['a visible TODO', 'VKN: TODO(abi)', /TODO note/],
  ])('throws on %s', (_, body, message) => {
    expect(() => resolveLegalBody(body, ctx)).toThrow(LegalBodyError);
    expect(() => resolveLegalBody(body, ctx)).toThrow(message);
  });

  it('drops comment-only lines without breaking lists, and splits plain lines into paragraphs', () => {
    const text = resolveLegalBody('- a\n<!-- TODO(abi): x -->\n- b\n\nUnvan: X\nAdres: Y', ctx);
    expect(parseBlocks(text)).toEqual([
      { type: 'ul', items: ['a', 'b'] },
      { type: 'p', text: 'Unvan: X' },
      { type: 'p', text: 'Adres: Y' },
    ]);
  });

  it('rewrites only site-relative page links', () => {
    const resolve = legalHrefResolver('en');
    expect(resolve('/kvkk/')).toBe('/en/kvkk/');
    expect(resolve('/iletisim/#harita')).toBe('/en/iletisim/#harita');
    expect(resolve('https://example.com/')).toBe('https://example.com/');
    expect(resolve('//evil.example/')).toBe('//evil.example/');
    expect(resolve('javascript:alert(1)')).toBe('javascript:alert(1)');
  });
});

describe('<Markdown> legal extensions', () => {
  it('renders tables (with mobile labels), rules and inline code; unsafe hrefs stay text', () => {
    const { container } = render(
      <Markdown
        source={'| Ad | Süre |\n|---|---|\n| `zarf` | 30 gün |\n\n---\n\n[x](javascript:alert(1)) [k](/kvkk/)'}
        resolveHref={legalHrefResolver('tr')}
      />,
    );
    const table = screen.getByRole('table');
    expect(within(table).getByRole('columnheader', { name: 'Ad' })).toBeInTheDocument();
    expect(within(table).getByText('zarf').tagName).toBe('CODE');
    expect(within(table).getByText('30 gün')).toHaveAttribute('data-label', 'Süre');
    expect(container.querySelector('hr')).not.toBeNull();
    expect(screen.queryByRole('link', { name: 'x' })).toBeNull();
    expect(screen.getByRole('link', { name: 'k' })).toHaveAttribute('href', '/tr/kvkk/');
  });

  it('keeps a pipe line without a separator as a paragraph', () => {
    expect(parseBlocks('| not | a table |')).toEqual([{ type: 'p', text: '| not | a table |' }]);
  });
});

describe('<CompanyRegister>', () => {
  it('shows the VKN as pending and hides e-mail/web until set', async () => {
    renderIntl(await CompanyRegister({ site, locale: 'tr' }));
    expect(screen.getByText('Eklenecek')).toBeInTheDocument();
    expect(screen.queryByText('E-posta')).toBeNull();
    expect(screen.getByText(site.legalName)).toBeInTheDocument();
  });

  it('shows VKN, e-mail and domain once set', async () => {
    renderIntl(await CompanyRegister({ site: fullSite, locale: 'tr' }));
    expect(screen.getByText('1234567890')).toBeInTheDocument();
    expect(screen.getByText('info@zarfakustik.com')).toBeInTheDocument();
    expect(screen.getByText('www.zarfakustik.com')).toBeInTheDocument();
  });
});

describe('<Footer> (Z7)', () => {
  const doors = content.listDoors();

  it('links all nine corporate/legal pages in the "Kurumsal" column', async () => {
    renderIntl(await Footer({ site, doors, locale: 'tr', flags: flagsOff }));
    const column = screen.getByTestId('footer-corporate');
    expect(within(column).getByRole('heading', { name: 'Kurumsal' })).toBeInTheDocument();
    const hrefs = within(column)
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(LEGAL_PAGE_SLUGS.map((slug) => `/${slug}`));
  });

  it('shows the company block without VKN or e-mail until they are set', async () => {
    renderIntl(await Footer({ site, doors, locale: 'tr', flags: flagsOff }));
    const block = screen.getByTestId('footer-company');
    expect(block).toHaveTextContent(site.legalName);
    expect(block).toHaveTextContent('Karacabey Vergi Dairesi');
    expect(block).toHaveTextContent(localize(site.contact.address, 'tr'));
    expect(block).toHaveTextContent(site.contact.phone);
    expect(block).not.toHaveTextContent('VKN');
    expect(block).not.toHaveTextContent('@');
  });

  it('adds VKN and e-mail once set', async () => {
    renderIntl(await Footer({ site: fullSite, doors, locale: 'tr', flags: flagsOff }));
    const block = screen.getByTestId('footer-company');
    expect(block).toHaveTextContent('VKN 1234567890');
    expect(block).toHaveTextContent('info@zarfakustik.com');
  });

  it('hides the payment badge area by default and shows neutral text badges with the flag', async () => {
    const { unmount } = renderIntl(await Footer({ site, doors, locale: 'tr' }));
    expect(screen.queryByTestId('payment-badges')).toBeNull();
    expect(document.body.textContent).not.toMatch(/Visa|Troy|taksit/i);
    unmount();
    renderIntl(await Footer({ site, doors, locale: 'tr', flags: { ...flagsOff, paymentBadges: true } }));
    const badges = screen.getByTestId('payment-badges');
    for (const label of ['Visa', 'Mastercard', 'Troy', 'Linkle Ödeme']) expect(badges).toHaveTextContent(label);
    expect(badges.querySelectorAll('li')).toHaveLength(4); // card list per provider contract, no SSL badge
    expect(badges).not.toHaveTextContent(/taksit/i);
    expect(badges.querySelector('img, svg')).toBeNull();
  });
});
