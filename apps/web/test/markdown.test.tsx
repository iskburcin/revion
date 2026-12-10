import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Markdown, parseBlocks } from '@/lib/markdown';

// The glossary "?" popover (ADR-0014) links through the i18n router.
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

describe('parseBlocks', () => {
  it('parses headings, paragraphs, lists and quotes', () => {
    const blocks = parseBlocks(`## Title\n\nLine one\nline two\n\n- a\n- b\n\n1. x\n2. y\n\n> quote`);
    expect(blocks).toEqual([
      { type: 'h2', text: 'Title' },
      { type: 'p', text: 'Line one line two' },
      { type: 'ul', items: ['a', 'b'] },
      { type: 'ol', items: ['x', 'y'] },
      { type: 'quote', text: 'quote' },
    ]);
  });
});

describe('<Markdown>', () => {
  it('renders inline formatting and safe links', () => {
    render(<Markdown source={'See **bold** and *it* [guide](/tr/blog/x) or [site](https://example.com).'} />);
    expect(screen.getByText('bold').tagName).toBe('STRONG');
    expect(screen.getByText('it').tagName).toBe('EM');
    expect(screen.getByRole('link', { name: 'guide' })).toHaveAttribute('href', '/tr/blog/x');
    expect(screen.getByRole('link', { name: 'site' })).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('never renders raw HTML or javascript: links', () => {
    const { container } = render(<Markdown source={'<img src=x onerror=alert(1)> [x](javascript:alert(1))'} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('a')).toBeNull();
    expect(container.textContent).toContain('<img src=x onerror=alert(1)>');
  });
});
