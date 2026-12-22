import { localize, type ContentFlagReader, type Locale, type SiteConfig } from '@zarf/schemas';
import { asset } from './paths';

/**
 * Turns a stored legal-page body (packages/content/src/legal, CMS `legal-pages`) into the
 * Markdown the page renders (Z7, ADR-0024). Build-time and pure; it FAILS CLOSED: an unknown
 * flag or token, an unbalanced block or a left-over note throws, so the build stops instead of
 * publishing a payment sentence or a TODO by mistake.
 *
 *  1. `<!-- if:flag -->…<!-- /if:flag -->` keeps its content only when the flag is on;
 *  2. every other HTML comment (TODO(abi)/TODO(hukuk) notes) is removed;
 *  3. `{{token}}` is filled from the site identity;
 *  4. consecutive plain lines become separate paragraphs (contract clauses, address lines).
 */

export const LEGAL_BODY_FLAGS = ['paymentBadges', 'installments', 'email', 'domain', 'vkn'] as const;
export type LegalBodyFlag = (typeof LEGAL_BODY_FLAGS)[number];

export const LEGAL_BODY_TOKENS = ['legalName', 'taxOffice', 'vkn', 'address', 'phone', 'email', 'domain'] as const;
export type LegalBodyToken = (typeof LEGAL_BODY_TOKENS)[number];

export interface LegalBodyContext {
  readonly flags: Readonly<Record<LegalBodyFlag, boolean>>;
  readonly tokens: Readonly<Partial<Record<LegalBodyToken, string>>>;
}

/** Shown where the VKN belongs while the owner has not supplied it (Z-S1). */
const VKN_PENDING: Record<Locale, string> = { tr: '(eklenecek)', en: '(to be added)' };

export function legalBodyContext(
  site: SiteConfig,
  flags: Pick<ContentFlagReader, 'paymentBadges' | 'installments'>,
  locale: Locale,
): LegalBodyContext {
  const { company, contact } = site;
  return {
    flags: {
      paymentBadges: flags.paymentBadges,
      installments: flags.installments,
      email: Boolean(contact.email),
      domain: Boolean(company.domain),
      vkn: Boolean(company.taxNumber),
    },
    tokens: {
      legalName: site.legalName,
      taxOffice: company.taxOffice,
      vkn: company.taxNumber ?? VKN_PENDING[locale],
      address: localize(contact.address, locale),
      phone: contact.phone,
      email: contact.email,
      domain: company.domain,
    },
  };
}

export class LegalBodyError extends Error {
  override name = 'LegalBodyError';
}

const isFlag = (name: string): name is LegalBodyFlag => (LEGAL_BODY_FLAGS as readonly string[]).includes(name);
const isToken = (name: string): name is LegalBodyToken => (LEGAL_BODY_TOKENS as readonly string[]).includes(name);

// Linear patterns only (no nested quantifiers): security review Z7 #9.
const MARKER = /<!--\s*(\/?)if:([A-Za-z]+)\s*-->/g;
const COMMENT = /<!--[\s\S]*?-->/g;
const TOKEN = /\{\{([A-Za-z]+)\}\}/g;
/** Placeholder for removed text, so lines that held only a comment can be dropped whole. */
const GAP = '\u0000';

/** Checks that conditional markers are known, paired and not nested. */
function checkMarkers(body: string): void {
  let open: string | null = null;
  for (const [, closing, name] of body.matchAll(MARKER)) {
    if (!isFlag(name!)) throw new LegalBodyError(`unknown legal-body flag "${name}"`);
    if (!closing) {
      if (open) throw new LegalBodyError(`nested if:${name} inside if:${open}`);
      open = name!;
    } else {
      if (open !== name) throw new LegalBodyError(`unexpected /if:${name}`);
      open = null;
    }
  }
  if (open) throw new LegalBodyError(`unclosed if:${open}`);
}

const PLAIN_LINE = (line: string) => line !== '' && !/^(#{1,6}\s|[-*]\s|\d+\.\s|>|\||-{3,}$)/.test(line);

/** Puts a blank line between consecutive plain lines (each becomes its own paragraph). */
function splitParagraphs(text: string): string {
  const lines = text.split('\n');
  const out: string[] = [];
  lines.forEach((line, i) => {
    out.push(line);
    const next = lines[i + 1];
    if (next !== undefined && PLAIN_LINE(line.trim()) && PLAIN_LINE(next.trim())) out.push('');
  });
  return out.join('\n');
}

export function resolveLegalBody(body: string, ctx: LegalBodyContext): string {
  let text = body.replace(/\r\n/g, '\n');
  checkMarkers(text);

  text = text.replace(
    /<!--\s*if:([A-Za-z]+)\s*-->([\s\S]*?)<!--\s*\/if:\1\s*-->/g,
    (_, name: LegalBodyFlag, inner: string) => (ctx.flags[name] ? `${GAP}${inner}${GAP}` : GAP),
  );
  text = text.replace(COMMENT, GAP);
  if (text.includes('<!--') || text.includes('-->')) throw new LegalBodyError('unterminated HTML comment');

  // A line that held only removed parts disappears with its line break; otherwise drop the gaps.
  text = text
    .split('\n')
    .filter((line) => !(line.includes(GAP) && line.replaceAll(GAP, '').trim() === ''))
    .join('\n')
    .replaceAll(GAP, '');

  text = text.replace(TOKEN, (_, name: string) => {
    if (!isToken(name)) throw new LegalBodyError(`unknown legal-body token {{${name}}}`);
    const value = ctx.tokens[name];
    if (!value) throw new LegalBodyError(`{{${name}}} has no value; wrap it in <!-- if:${name} -->`);
    return value;
  });

  text = splitParagraphs(text.replace(/[ \t]+$/gm, ''))
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (/TODO\(/.test(text)) throw new LegalBodyError('a TODO note would be rendered');
  return text;
}

/** Site-relative page links inside legal bodies (`/kvkk/`, `/iletisim/#harita`). */
const PAGE_LINK = /^\/[a-z0-9-]+(\/[a-z0-9-]+)*\/?(#[a-z0-9-]+)?$/;

/**
 * Link rewrite for legal bodies: `/kvkk/` → `<base path>/<locale>/kvkk/`. Anything else
 * (external links, anchors) is left for the Markdown renderer's SAFE_HREF check.
 */
export function legalHrefResolver(locale: Locale) {
  return (href: string): string => (PAGE_LINK.test(href) ? asset(`/${locale}${href}`) : href);
}
