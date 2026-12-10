import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import messages from '../messages/tr.json';
import { FaqList } from '@/components/faq/faq-list';
import { DbExplainer, perceivedReductionPercent } from '@/components/lobby/db-explainer';
import { recommend, SolutionFinder } from '@/components/lobby/solution-finder';
import { getContent } from '@/lib/content/static-repository';
import { faqJsonLd } from '@/lib/seo';

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const wrap = (ui: ReactNode) =>
  render(
    <NextIntlClientProvider locale="tr" messages={messages}>
      {ui}
    </NextIntlClientProvider>,
  );

const content = getContent();
const doors = content.listDoors().map((d) => ({ id: d.id, slug: d.slug, label: d.label.tr }));

describe('perceivedReductionPercent (10 dB ≈ half as loud)', () => {
  it('follows the 2^(-dB/10) rule of thumb', () => {
    expect(perceivedReductionPercent(0)).toBe(0);
    expect(perceivedReductionPercent(10)).toBe(50);
    expect(perceivedReductionPercent(20)).toBe(75);
    expect(perceivedReductionPercent(30)).toBe(88);
  });
});

describe('<DbExplainer>', () => {
  it('updates the perceived reduction when the slider moves', async () => {
    wrap(<DbExplainer />);
    expect(screen.getByRole('status')).toHaveTextContent('%50');
    // jsdom has no keyboard support for range inputs; drive it via a change event.
    fireEvent.change(screen.getByRole('slider'), { target: { value: '20' } });
    expect(screen.getByRole('status')).toHaveTextContent('%75');
  });
});

describe('solution finder', () => {
  it('recommends by location and suggests the guide when unsure', () => {
    expect(recommend('mechanical', 'machine')).toEqual({ door: 'mechanical', showGuide: false });
    expect(recommend('homeowners', 'unsure')).toEqual({ door: 'homeowners', showGuide: true });
    expect(recommend(null, null)).toEqual({ door: null, showGuide: true });
  });

  it('routes the visitor to the chosen door form', async () => {
    wrap(<SolutionFinder doors={doors} />);
    expect(screen.getByText('Önce sorunun nerede olduğunu seçin.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /makine dairesi/i }));
    await userEvent.click(screen.getByRole('button', { name: /makine uğultusu/i }));
    expect(screen.getByRole('button', { name: /makine dairesi/i })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('link', { name: /bu kapıdan girin/i })).toHaveAttribute('href', '/mekanik-endustriyel/kesif');
    expect(screen.queryByRole('link', { name: /ayırt edin/i })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /emin değilim/i }));
    expect(screen.getByRole('link', { name: /ayırt edin/i })).toBeInTheDocument();
  });
});

describe('FAQ', () => {
  it('every door and the lobby have questions', () => {
    expect(content.getSiteConfig().faqs.length).toBeGreaterThan(0);
    for (const door of content.listDoors()) expect(door.faqs.length, door.id).toBeGreaterThan(0);
  });

  it('renders an accessible accordion and FAQPage data', () => {
    const items = content.getSiteConfig().faqs;
    const { container } = render(<FaqList items={items} locale="tr" title="SSS" id="t" />);
    expect(screen.getByRole('heading', { name: 'SSS' })).toBeInTheDocument();
    expect(container.querySelectorAll('details')).toHaveLength(items.length);
    const ld = faqJsonLd(items, 'en');
    expect(ld['@type']).toBe('FAQPage');
    expect(ld.mainEntity[0]).toMatchObject({ '@type': 'Question', acceptedAnswer: { '@type': 'Answer' } });
  });

  it('renders nothing without items', () => {
    const { container } = render(<FaqList items={[]} locale="tr" title="SSS" id="t" />);
    expect(container).toBeEmptyDOMElement();
  });
});
