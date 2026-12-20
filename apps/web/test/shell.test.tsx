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
    expect(doorHref({ slug: 'yapi-akustigi' })).toBe('/yapi-akustigi/');
    expect(doorHref({ slug: 'yapi-akustigi', scenario: 'footsteps', noise: 'impact', building: 'concrete' })).toBe(
      '/yapi-akustigi/?senaryo=footsteps&ses=impact&yapi=concrete',
    );
    expect(doorHref({ slug: 'yapi-akustigi', noise: 'unsure', building: 'unknown' })).toBe('/yapi-akustigi/');
  });

  it('maps only certain scenarios and links knowledge anchors', () => {
    expect(scenarioFor('building', 'airborne')).toBe('neighbour-wall');
    expect(scenarioFor('building', 'machine')).toBeNull();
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
    expect(within(menu).getAllByRole('link')).toHaveLength(3);
    await userEvent.keyboard('{Escape}');
    expect(document.getElementById('solutions-menu')).toBeNull();
  });

  it('opens a mobile drawer with the CTA, the three doors and the menu', async () => {
    wrap(<Header solutions={solutions} />);
    await userEvent.click(screen.getByRole('button', { name: 'Menü' }));
    const drawer = document.getElementById('mobile-nav')!;
    expect(within(drawer).getByRole('link', { name: /ücretsiz ön analiz/i })).toBeInTheDocument();
    expect(within(drawer).getByRole('link', { name: 'Ticari ve Özel Mekân Akustiği' })).toHaveAttribute('href', '/ticari-ozel-mekan');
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
    expect(isDoorPage('/yapi-akustigi/', ['yapi-akustigi'])).toBe(true);
    expect(isDoorPage('/yapi-akustigi/kesif', ['yapi-akustigi'])).toBe(false);
    nav.pathname = '/yapi-akustigi';
    const { container } = wrap(<MobileActionBar whatsapp="905424565482" doorSlugs={['yapi-akustigi']} />);
    expect(container.querySelector('[data-testid="mobile-action-bar"]')).toBeNull();
    wrap(<MobileActionBar whatsapp="905424565482" doorSlugs={['yapi-akustigi']} primary={<a href="/yapi-akustigi/kesif?senaryo=x">Kapı formu</a>} />);
    expect(within(screen.getByTestId('mobile-action-bar')).getByRole('link', { name: 'Kapı formu' })).toBeInTheDocument();
  });

  it('keeps only WhatsApp on form pages', () => {
    expect(isFormPage('/on-analiz/')).toBe(true);
    expect(isFormPage('/yapi-akustigi/kesif')).toBe(true);
    expect(isFormPage('/yapi-akustigi')).toBe(false);
    nav.pathname = '/yapi-akustigi/kesif';
    wrap(<MobileActionBar whatsapp="905424565482" />);
    const bar = screen.getByTestId('mobile-action-bar');
    expect(within(bar).queryByRole('link', { name: /ön analiz/i })).toBeNull();
    expect(within(bar).getByRole('link', { name: /whatsapp/i })).toBeInTheDocument();
  });
});
