import { parseHeading, type Locale } from '@zarf/schemas';
import { Fragment, type ReactNode } from 'react';
import { TermPopover } from '@/components/knowledge/term-popover';
import { createGlossaryLinker } from '@/lib/knowledge/glossary-linker';
import type { GlossaryLinking } from '@/lib/knowledge/terms';

/**
 * Minimal, SAFE Markdown → React renderer for blog and legal bodies.
 * Supports: ## / ### headings, paragraphs, - lists, 1. lists, > quotes, --- rules,
 * pipe tables (Z7), **bold**, *italic*, `code` and [links](https://…). Raw HTML is never
 * interpreted (React escapes everything), and only http(s)/relative links are rendered.
 * `resolveHref` may rewrite a link (legal pages: site-relative `/slug/` → base path + locale)
 * before the safety check.
 * `## Heading {#anchor}` gives a heading a permanent id (lowercase ASCII and hyphens only, ADR-0026).
 * With `glossary`, the first occurrence of each "?" term in body text (not headings, links
 * or emphasis) gets a `<TermPopover>` (brief v3 §7.2, ADR-0015).
 */

export type Block =
  | { type: 'h2' | 'h3'; text: string; id?: string }
  | { type: 'p' | 'quote'; text: string }
  | { type: 'ul' | 'ol'; items: string[] }
  | { type: 'hr' }
  | { type: 'table'; head: string[]; rows: string[][] };

const TABLE_SEPARATOR = /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?$/;

/** Cells of one `| a | b |` row (outer pipes optional, cells trimmed). */
function tableCells(line: string): string[] {
  return line.replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
}

export function parseBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  let paragraph: string[] = [];
  let list: { type: 'ul' | 'ol'; items: string[] } | null = null;
  let table: string[] | null = null;

  const flushTable = () => {
    if (!table) return;
    const [head, separator, ...rows] = table;
    if (separator !== undefined && TABLE_SEPARATOR.test(separator)) {
      blocks.push({ type: 'table', head: tableCells(head!), rows: rows.map(tableCells) });
    } else {
      // Not a real table: keep the text as a paragraph.
      blocks.push({ type: 'p', text: table.join(' ') });
    }
    table = null;
  };

  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'p', text: paragraph.join(' ') });
    if (list) blocks.push(list);
    flushTable();
    paragraph = [];
    list = null;
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    if (line.startsWith('|')) {
      if (!table) flush();
      (table ??= []).push(line);
      continue;
    }
    if (table) flushTable();
    if (/^-{3,}$/.test(line)) {
      flush();
      blocks.push({ type: 'hr' });
      continue;
    }
    const heading = parseHeading(line);
    const bullet = /^[-*]\s+(.*)$/.exec(line);
    const ordered = /^\d+\.\s+(.*)$/.exec(line);
    const quote = /^>\s?(.*)$/.exec(line);

    if (heading) {
      flush();
      blocks.push({ type: heading.level === 2 ? 'h2' : 'h3', text: heading.text, ...(heading.id ? { id: heading.id } : {}) });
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
/** Browsers drop tabs and newlines inside URLs (`/<TAB>/host` → `//host`); no real link has them. */
const UNSAFE_HREF_CHARS = /[\s\\]/;
const INLINE = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;

/** Turns a plain text run into nodes (identity unless glossary linking is on). */
type TextRenderer = (text: string, key: number) => ReactNode;
const plainText: TextRenderer = (text, key) => <Fragment key={key}>{text}</Fragment>;

/** Optional link rewrite, applied before the SAFE_HREF check. */
export type HrefResolver = (href: string) => string;
const sameHref: HrefResolver = (href) => href;

export function renderInline(
  text: string,
  renderText: TextRenderer = plainText,
  resolveHref: HrefResolver = sameHref,
): ReactNode[] {
  return text.split(INLINE).filter(Boolean).map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const href = resolveHref(link[2]!.trim());
      if (!SAFE_HREF.test(href) || UNSAFE_HREF_CHARS.test(href)) return <Fragment key={i}>{link[1]}</Fragment>;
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
  resolveHref = sameHref,
}: {
  source: string;
  glossary?: GlossaryLinking;
  locale?: Locale;
  resolveHref?: HrefResolver;
}) {
  const body = glossary ? glossaryRenderer(glossary, locale) : plainText;
  const inline = (text: string, render: TextRenderer = plainText) => renderInline(text, render, resolveHref);
  return (
    <div className="prose-zarf">
      {parseBlocks(source).map((block, i) => {
        switch (block.type) {
          case 'h2':
            return <h2 key={i} id={block.id}>{inline(block.text)}</h2>;
          case 'h3':
            return <h3 key={i} id={block.id}>{inline(block.text)}</h3>;
          case 'hr':
            return <hr key={i} />;
          case 'table': {
            const hasHead = block.head.some(Boolean);
            return (
              // Stacks into label/value cards below `sm` (globals.css), so no horizontal scroll.
              // Explicit roles: `display: block` can drop the table semantics.
              <div key={i} className="prose-table">
                <table role="table">
                  {hasHead && (
                    <thead role="rowgroup">
                      <tr role="row">
                        {block.head.map((cell, j) => (
                          <th key={j} role="columnheader" scope="col">
                            {inline(cell)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody role="rowgroup">
                    {block.rows.map((row, r) => (
                      <tr key={r} role="row">
                        {row.map((cell, j) => (
                          <td key={j} role="cell" data-label={hasHead ? block.head[j]?.replace(/[*`]/g, '') : undefined}>
                            {inline(cell, body)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          case 'quote':
            return <blockquote key={i}>{inline(block.text, body)}</blockquote>;
          case 'ul':
          case 'ol': {
            const List = block.type;
            return (
              <List key={i}>
                {block.items.map((item, j) => (
                  <li key={j}>{inline(item, body)}</li>
                ))}
              </List>
            );
          }
          default:
            return <p key={i}>{inline(block.text, body)}</p>;
        }
      })}
    </div>
  );
}
