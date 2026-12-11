import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import messages from '../messages/tr.json';
import { Header, PRIMARY_NAV } from '@/components/layout/header';
import { LocaleSwitcher } from '@/components/layout/locale-switcher';
import { isDoorPage, isFormPage, MobileActionBar } from '@/components/layout/mobile-action-bar';
import { getContent } from '@/lib/content/static-repository';
import { isEnglishVisible, visibleLocales } from '@/lib/site-flags';
import { buildingTypeHref, doorHref, knowledgeHref, ROUTES, scenarioFor, whatsappHref } from '@/lib/site-links';

const nav = vi.hoisted(() => ({ pathname: '/' }));

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, locale: _locale, ...rest }: { href: string; locale?: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  usePathname: () => nav.pathname,
}));

vi.mock('next-themes', () => ({ useTheme: () => ({ resolvedTheme: 'light', setTheme: () => {} }) }));

const wrap = (ui: ReactNode, locale = 'tr') =>
  render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      {ui}
    </NextIntlClientProvider>,
  );

const solutions = getContent()
  .listDoors()
  .map((d) => ({ id: d.id, slug: d.slug, icon: d.icon, label: d.label.tr, teaser: d.teaser.tr }));

beforeEach(() => {
  nav.pathname = '/';
});

describe('site links', () => {
  it('builds door links with the lobby answers (?senaryo=&ses=&yapi=)', () => {
    expect(doorHref({ slug: 'ev-konut' })).toBe('/ev-konut/');
    expect(doorHref({ slug: 'ev-konut', scenario: 'footsteps', noise: 'impact', building: 'concrete' })).toBe(
      '/ev-konut/?senaryo=footsteps&ses=impact&yapi=concrete',
    );
    expect(doorHref({ slug: 'ev-konut', noise: 'unsure', building: 'unknown' })).toBe('/ev-konut/');
  });

  it('maps only certain scenarios and links knowledge anchors', () => {
    expect(scenarioFor('homeowners', 'airborne')).toBe('neighbour-wall');
    expect(scenarioFor('homeowners', 'machine')).toBeNull();
    expect(scenarioFor('commercial', 'impact')).toBeNull();
    expect(knowledgeHref('massSpringMass')).toBe('/bilgi-merkezi/#kutle-yay-kutle');
    expect(buildingTypeHref('unknown')).toBe('/yapi-tipleri/');
  });

  it('keeps only digits in WhatsApp numbers', () => {
    expect(whatsappHref('+90 542/../x', 'a b')).toBe('https://wa.me/90542?text=a%20b');
    expect(() => whatsappHref('abc', 'x')).toThrow();
  });
});

describe('EN flag (brief §12a)', () => {
  it('hides English by default but keeps the current locale', () => {
    expect(isEnglishVisible(undefined)).toBe(false);
    expect(isEnglishVisible('true')).toBe(true);
    expect(visibleLocales('tr', false)).toEqual(['tr']);
    expect(visibleLocales('en', false)).toEqual(['tr', 'en']);
    expect(visibleLocales('tr', true)).toEqual(['tr', 'en']);
  });

  it('renders no switcher while only Turkish is offered', () => {
    const { container } = wrap(<LocaleSwitcher />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('<Header>', () => {
  it('has the brief §4.1 menu, the solutions dropdown and the pre-analysis button', async () => {
    wrap(<Header solutions={solutions} />);
    const primary = screen.getAllByRole('navigation', { name: 'Ana menü' })[0]!;
    for (const label of ['Yapı tipine göre', 'Nasıl çalışıyoruz', 'Bilgi Merkezi', 'İletişim']) {
      expect(within(primary).getByRole('link', { name: label })).toBeInTheDocument();
    }
    expect(PRIMARY_NAV.map((n) => n.href)).toContain(ROUTES.knowledge);
    expect(screen.getByRole('link', { name: 'Ücretsiz ön analiz' })).toHaveAttribute('href', '/on-analiz');

    await userEvent.click(screen.getByRole('button', { name: 'Çözümler' }));
    const menu = document.getElementById('solutions-menu')!;
    expect(within(menu).getAllByRole('link')).toHaveLength(5);
    await userEvent.keyboard('{Escape}');
    expect(document.getElementById('solutions-menu')).toBeNull();
  });

  it('opens a mobile drawer with the CTA, the five doors and the menu', async () => {
    wrap(<Header solutions={solutions} />);
    await userEvent.click(screen.getByRole('button', { name: 'Menü' }));
    const drawer = document.getElementById('mobile-nav')!;
    expect(within(drawer).getByRole('link', { name: /ücretsiz ön analiz/i })).toBeInTheDocument();
    expect(within(drawer).getByRole('link', { name: 'Stüdyo & Sinema' })).toHaveAttribute('href', '/studyo-sinema');
    expect(within(drawer).getByRole('link', { name: 'Bilgi Merkezi' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Kapat' }));
    expect(document.getElementById('mobile-nav')).toBeNull();
  });
});

describe('<MobileActionBar>', () => {
  it('shows the pre-analysis button and WhatsApp', () => {
    wrap(<MobileActionBar whatsapp="905424565482" />);
    const bar = screen.getByTestId('mobile-action-bar');
    expect(within(bar).getByRole('link', { name: /ücretsiz ön analiz/i })).toHaveAttribute('href', '/on-analiz');
    expect(within(bar).getByRole('link', { name: /whatsapp/i }).getAttribute('href')).toMatch(/^https:\/\/wa\.me\/905424565482\?text=/);
  });

  it('leaves door pages to their own door-aware bar (one bar per page)', () => {
    expect(isDoorPage('/ev-konut/', ['ev-konut'])).toBe(true);
    expect(isDoorPage('/ev-konut/kesif', ['ev-konut'])).toBe(false);
    nav.pathname = '/ev-konut';
    const { container } = wrap(<MobileActionBar whatsapp="905424565482" doorSlugs={['ev-konut']} />);
    expect(container.querySelector('[data-testid="mobile-action-bar"]')).toBeNull();
    wrap(<MobileActionBar whatsapp="905424565482" doorSlugs={['ev-konut']} primary={<a href="/ev-konut/kesif?senaryo=x">Kapı formu</a>} />);
    expect(within(screen.getByTestId('mobile-action-bar')).getByRole('link', { name: 'Kapı formu' })).toBeInTheDocument();
  });

  it('keeps only WhatsApp on form pages', () => {
    expect(isFormPage('/on-analiz/')).toBe(true);
    expect(isFormPage('/ev-konut/kesif')).toBe(true);
    expect(isFormPage('/ev-konut')).toBe(false);
    nav.pathname = '/ev-konut/kesif';
    wrap(<MobileActionBar whatsapp="905424565482" />);
    const bar = screen.getByTestId('mobile-action-bar');
    expect(within(bar).queryByRole('link', { name: /ön analiz/i })).toBeNull();
    expect(within(bar).getByRole('link', { name: /whatsapp/i })).toBeInTheDocument();
  });
});
