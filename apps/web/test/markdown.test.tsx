import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Markdown, parseBlocks } from '@/lib/markdown';

// The glossary "?" popover (ADR-0015) links through the i18n router.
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

describe('heading anchors (ADR-0026)', () => {
  it('reads {#id} and leaves unsafe ids as text', () => {
    expect(parseBlocks('## A {#a-b}\n### B {#c}\n## C {#X"y}')).toEqual([
      { type: 'h2', text: 'A', id: 'a-b' },
      { type: 'h3', text: 'B', id: 'c' },
      { type: 'h2', text: 'C {#X"y}' },
    ]);
    const { container } = render(<Markdown source={'## A {#a-b}\n\n## D'} />);
    expect(container.querySelector('h2#a-b')).toHaveTextContent(/^A$/);
    expect(container.querySelectorAll('h2')[1]).not.toHaveAttribute('id');
  });
});

describe('tables', () => {
  it('renders a pipe table with labels for the stacked phone layout', () => {
    render(<Markdown source={'| Hz | dBA |\n|---|---|\n| 63 | −26 |'} />);
    expect(screen.getByRole('columnheader', { name: 'dBA' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '−26' })).toHaveAttribute('data-label', 'dBA');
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

  it('rejects links with control characters or backslashes (browsers strip tabs: "/<TAB>/host" → "//host")', () => {
    const { container } = render(<Markdown source={'[a](/\t/evil.example) [b](/x\\y) [c](/a b)'} />);
    expect(container.querySelector('a')).toBeNull();
  });

  it('never renders raw HTML or javascript: links', () => {
    const { container } = render(<Markdown source={'<img src=x onerror=alert(1)> [x](javascript:alert(1))'} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('a')).toBeNull();
    expect(container.textContent).toContain('<img src=x onerror=alert(1)>');
  });
});
