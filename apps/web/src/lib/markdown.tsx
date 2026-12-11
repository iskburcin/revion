import type { Locale } from '@revion/schemas';
import { Fragment, type ReactNode } from 'react';
import { TermPopover } from '@/components/knowledge/term-popover';
import { createGlossaryLinker } from '@/lib/knowledge/glossary-linker';
import type { GlossaryLinking } from '@/lib/knowledge/terms';

/**
 * Minimal, SAFE Markdown → React renderer for blog bodies.
 * Supports: ## / ### headings, paragraphs, - lists, 1. lists, > quotes,
 * **bold**, *italic* and [links](https://…). Raw HTML is never interpreted
 * (React escapes everything), and only http(s)/relative links are rendered.
 * With `glossary`, the first occurrence of each "?" term in body text (not headings, links
 * or emphasis) gets a `<TermPopover>` (brief v3 §7.2, ADR-0015).
 */

export type Block =
  | { type: 'h2' | 'h3' | 'p' | 'quote'; text: string }
  | { type: 'ul' | 'ol'; items: string[] };

export function parseBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  let paragraph: string[] = [];
  let list: { type: 'ul' | 'ol'; items: string[] } | null = null;

  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'p', text: paragraph.join(' ') });
    if (list) blocks.push(list);
    paragraph = [];
    list = null;
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    const heading = /^(#{2,3})\s+(.*)$/.exec(line);
    const bullet = /^[-*]\s+(.*)$/.exec(line);
    const ordered = /^\d+\.\s+(.*)$/.exec(line);
    const quote = /^>\s?(.*)$/.exec(line);

    if (heading) {
      flush();
      blocks.push({ type: heading[1] === '##' ? 'h2' : 'h3', text: heading[2]! });
    } else if (bullet || ordered) {
      const type = bullet ? 'ul' : 'ol';
      if (paragraph.length || (list && list.type !== type)) flush();
      list ??= { type, items: [] };
      list.items.push((bullet ?? ordered)![1]!);
    } else if (quote) {
      flush();
      blocks.push({ type: 'quote', text: quote[1]! });
    } else {
      if (list) flush();
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
}

// Absolute http(s), same-site paths (not protocol-relative //host or /\host) and anchors.
const SAFE_HREF = /^(https?:\/\/|\/(?![/\\])|#)/i;
const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;

/** Turns a plain text run into nodes (identity unless glossary linking is on). */
type TextRenderer = (text: string, key: number) => ReactNode;
const plainText: TextRenderer = (text, key) => <Fragment key={key}>{text}</Fragment>;

export function renderInline(text: string, renderText: TextRenderer = plainText): ReactNode[] {
  return text.split(INLINE).filter(Boolean).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const href = link[2]!.trim();
      if (!SAFE_HREF.test(href)) return <Fragment key={i}>{link[1]}</Fragment>;
      const external = /^https?:/i.test(href);
      return (
        <a key={i} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {link[1]}
        </a>
      );
    }
    return renderText(part, i);
  });
}

function glossaryRenderer(glossary: GlossaryLinking, locale: Locale): TextRenderer {
  const link = createGlossaryLinker(glossary.matchers, locale);
  return (text, key) => (
    <Fragment key={key}>
      {link(text).map((segment, j) => {
        const term = segment.termId ? glossary.terms[segment.termId] : undefined;
        return term ? (
          <TermPopover key={j} term={term}>
            {segment.text}
          </TermPopover>
        ) : (
          <Fragment key={j}>{segment.text}</Fragment>
        );
      })}
    </Fragment>
  );
}

export function Markdown({
  source,
  glossary,
  locale = 'tr',
}: {
  source: string;
  glossary?: GlossaryLinking;
  locale?: Locale;
}) {
  const body = glossary ? glossaryRenderer(glossary, locale) : plainText;
  return (
    <div className="prose-revion">
      {parseBlocks(source).map((block, i) => {
        switch (block.type) {
          case 'h2':
            return <h2 key={i}>{renderInline(block.text)}</h2>;
          case 'h3':
            return <h3 key={i}>{renderInline(block.text)}</h3>;
          case 'quote':
            return <blockquote key={i}>{renderInline(block.text, body)}</blockquote>;
          case 'ul':
          case 'ol': {
            const List = block.type;
            return (
              <List key={i}>
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item, body)}</li>
                ))}
              </List>
            );
          }
          default:
            return <p key={i}>{renderInline(block.text, body)}</p>;
        }
      })}
    </div>
  );
}
