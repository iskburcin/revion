import type { AccreditedPartner, CaseScenario } from '@zarf/schemas';
import { render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import en from '../messages/en.json';
import messages from '../messages/tr.json';
import { FaqList } from '@/components/faq/faq-list';
import { CaseScenarios } from '@/components/home/case-scenarios';
import { COMPARISON_ROWS } from '@/components/home/comparison-figure';
import { HeroFacts } from '@/components/home/hero-facts';
import { ProcessDiagram } from '@/components/home/process-diagram';
import { SECTION_LEGEND, SectionDrawing } from '@/components/home/section-drawing';
import { ServiceAreas } from '@/components/home/service-areas';
import { TechnicalComparison } from '@/components/home/technical-comparison';
import { getContent } from '@/lib/content/static-repository';
import { faqJsonLd } from '@/lib/seo';

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

// Server components read their strings through next-intl/server: serve the Turkish catalogue.
vi.mock('next-intl/server', async () => {
  const { createTranslator } = await import('next-intl');
  const tr = (await import('../messages/tr.json')).default;
  return { getTranslations: async (namespace: string) => createTranslator({ locale: 'tr', messages: tr, namespace: namespace as never }) };
});

const content = getContent();
const doors = content.listDoors();
const site = content.getSiteConfig();

describe('home copy (ZARF brief §6.1, brand doc §3)', () => {
  it('uses the brief hero message, sub-copy and actions', () => {
    expect(messages.home.hero.title).toBe('Ses ve titreşim problemlerine, kaynağından yapıya uzanan sistem çözümleri.');
    expect(site.heroSubtitle.tr).toBe(
      'Makine ve tesisat kaynaklı titreşimlerden yapı içindeki hava doğuşlu ses ve darbe sesi problemlerine kadar; ölçüm, teknik değerlendirme, projelendirme ve uygulama süreçlerini bir bütün olarak ele alıyoruz.',
    );
    expect(messages.home.hero.ctaPrimary).toBe('Projenizi Değerlendirelim');
    expect(messages.home.hero.ctaSecondary).toBe('WhatsApp ile İletişime Geçin');
    expect(messages.nav.cta).toBe('Ön Değerlendirme Talep Et');
  });

  it('has no banned words or absolute promises, and names TÜRKAK only in the flag-gated line', () => {
    for (const catalogue of [messages.home, en.home]) {
      const all = JSON.stringify(catalogue).toLocaleLowerCase('tr');
      for (const banned of ['mühendis', 'engineer', 'garanti', 'guarantee', 'sıfır ses', 'zero noise', '%100', '100%', 'tamamen', 'completely']) {
        expect(all, banned).not.toContain(banned);
      }
      const { partner: _gated, ...rest } = catalogue.hero;
      expect(JSON.stringify({ ...catalogue, hero: rest }).toLocaleLowerCase('tr')).not.toContain('türkak');
    }
  });

  it('keeps tr and en in step', () => {
    const keys = (o: object, prefix = ''): string[] =>
      Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' && v ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));
    expect(keys(en.home).sort()).toEqual(keys(messages.home).sort());
  });
});

describe('<HeroFacts>', () => {
  const partner: AccreditedPartner = {
    name: 'Örnek Laboratuvar',
    accreditationNumber: 'AB-0000-T',
    scope: { tr: 'yapı akustiği ölçümleri', en: 'building acoustics measurements' },
    verifiedAt: '2026-12-01',
  };

  it('names no accredited lab while trust.turkakPartner is null', async () => {
    render(await HeroFacts({ site, partner: null, locale: 'tr' }));
    expect(screen.getByText(/Karacabey\/Bursa merkezli/)).toBeInTheDocument();
    expect(screen.queryByText(/TÜRKAK/)).toBeNull();
    expect(screen.getByText(`“${site.slogan.tr}”`)).toBeInTheDocument();
  });

  it('names the verified partner and its scope once the flag is set', async () => {
    render(await HeroFacts({ site, partner, locale: 'tr' }));
    expect(screen.getByText('Ölçümde TÜRKAK akreditasyonlu laboratuvar ortağımız: Örnek Laboratuvar, akreditasyon no. AB-0000-T (yapı akustiği ölçümleri)')).toBeInTheDocument();
  });

  it('hides the slogan when the hero is not an allowed placement', async () => {
    render(await HeroFacts({ site: { ...site, sloganPlacements: ['footer'] }, partner: null, locale: 'tr' }));
    expect(screen.queryByText(`“${site.slogan.tr}”`)).toBeNull();
  });
});

describe('hero drawing', () => {
  it('is one labelled image with four legend entries', () => {
    render(<SectionDrawing label="kesit" />);
    expect(screen.getByRole('img', { name: 'kesit' })).toBeInTheDocument();
    expect(SECTION_LEGEND).toHaveLength(4);
    for (const key of SECTION_LEGEND) expect(messages.home.drawing.legend[key]).toBeTruthy();
  });
});

describe('<ServiceAreas> (brief §6.2)', () => {
  it('shows the three doors, Mekanik ve Endüstriyel first, each with its sub-items and door link', async () => {
    render(await ServiceAreas({ doors, locale: 'tr' }));
    const articles = screen.getAllByRole('article');
    expect(articles).toHaveLength(3);
    expect(within(articles[0]!).getByRole('heading', { level: 3 })).toHaveTextContent('Mekanik ve Endüstriyel Akustik');
    doors.forEach((door, i) => {
      const article = articles[i]!;
      expect(within(article).getAllByRole('listitem')).toHaveLength(door.scope.length);
      expect(within(article).getByRole('link')).toHaveAttribute('href', `/${door.slug}/`);
    });
    expect(within(articles[0]!).getByText(/endüstriyel boru ceketleme/)).toBeInTheDocument();
  });
});

describe('<ProcessDiagram> (brief §6.3)', () => {
  it('lists the seven steps in order and marks the conditional measurement step', async () => {
    const process = content.getWorkProcess();
    render(await ProcessDiagram({ process, locale: 'tr' }));
    const steps = screen.getAllByRole('heading', { level: 3 });
    expect(steps.map((h) => h.textContent)).toEqual(process.steps.map((s, i) => `${i + 1}. ${s.title.tr}`));
    expect(screen.getAllByText('(gerekli durumlarda)', { exact: false })).toHaveLength(1);
    expect(screen.getByText(/akredite ölçüm kuruluşlarıyla ölçüm ve analiz/)).toBeInTheDocument();
    for (const phase of Object.values(process.phases)) expect(screen.getAllByText(phase.tr).length).toBeGreaterThan(0);
  });
});

describe('<CaseScenarios> (plan Ç6)', () => {
  it('labels every seed as an example scenario, never as a case study', async () => {
    const cases = content.listCaseScenarios();
    expect(cases).toHaveLength(3);
    render(await CaseScenarios({ cases, doors, locale: 'tr' }));
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.getAllByText('Örnek senaryo')).toHaveLength(3);
    expect(screen.queryByText('Vaka analizi')).toBeNull();
    expect(screen.getAllByText('Problem')).toHaveLength(3);
    expect(screen.getAllByText('Hedef ve değerlendirme')).toHaveLength(3);
    expect(screen.getAllByRole('link', { name: /İlgili hizmet: Mekanik/ })).toHaveLength(2);
  });

  it('shows "Vaka analizi" only for a real case', async () => {
    const real: CaseScenario = { ...content.listCaseScenarios()[0]!, kind: 'real' };
    render(await CaseScenarios({ cases: [real], doors, locale: 'tr' }));
    expect(screen.getByText('Vaka analizi')).toBeInTheDocument();
  });

  it('renders nothing without cases', async () => {
    expect(await CaseScenarios({ cases: [], doors, locale: 'tr' })).toBeNull();
  });
});

describe('<TechnicalComparison> (brief §6.5)', () => {
  it('compares the four topics, each with a right use, a limit and the system design', async () => {
    render(await TechnicalComparison());
    const rows = screen.getAllByRole('article');
    expect(rows).toHaveLength(COMPARISON_ROWS.length);
    expect(COMPARISON_ROWS).toEqual(['foam', 'wall', 'fixing', 'base']);
    for (const row of rows) {
      expect(within(row).getByText('Doğru kullanımı')).toBeInTheDocument();
      expect(within(row).getByText('Sınırı')).toBeInTheDocument();
      expect(within(row).getByText('Sistem tasarımı')).toBeInTheDocument();
    }
    expect(within(rows[0]!).getByText(/yansımaları ve yankıyı, özellikle orta ve yüksek frekanslarda/)).toBeInTheDocument();
  });
});

describe('FAQ', () => {
  it('the home teaser has enough questions and every door has questions', () => {
    expect(site.faqs.length).toBeGreaterThanOrEqual(4);
    for (const door of doors) expect(door.faqs.length, door.id).toBeGreaterThan(0);
  });

  it('renders an accessible accordion and FAQPage data', () => {
    const items = site.faqs;
    const { container } = render(<FaqList items={items} locale="tr" title="SSS" id="t" />);
    expect(screen.getByRole('heading', { name: 'SSS' })).toBeInTheDocument();
    expect(container.querySelectorAll('details')).toHaveLength(items.length);
    const ld = faqJsonLd(items, 'en');
    expect(ld['@type']).toBe('FAQPage');
    expect(ld.mainEntity[0]).toMatchObject({ '@type': 'Question', acceptedAnswer: { '@type': 'Answer' } });
  });

  it('leaves questions answered on /sss/ out of the FAQPage data (ADR-0026)', () => {
    const count = (items: typeof site.faqs) => {
      const { container, unmount } = render(<FaqList items={items} locale="tr" title="SSS" id="t" />);
      const script = container.querySelector('script[type="application/ld+json"]');
      const n = script ? JSON.parse(script.textContent ?? '{}').mainEntity.length : 0;
      unmount();
      return n;
    };
    expect(count(site.faqs)).toBe(0);
    const commercial = doors.find((d) => d.id === 'commercial')!.faqs;
    expect(count(commercial)).toBe(commercial.length - 1);
    expect(count(doors.find((d) => d.id === 'mechanical')!.faqs)).toBe(4);
  });

  it('renders nothing without items', () => {
    const { container } = render(<FaqList items={[]} locale="tr" title="SSS" id="t" />);
    expect(container).toBeEmptyDOMElement();
  });
});
