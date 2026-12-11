import type { Locale } from '@revion/schemas';
import { getLocale } from 'next-intl/server';
import type { ReactNode } from 'react';
import { resolveTerm } from '@/lib/knowledge/terms';
import { TermPopover } from './term-popover';

/**
 * Server-side `<Term>` for pages and server components (ADR-0015):
 *
 *   <Term id="kutle-yay-kutle" />                  → "kütle-yay-kütle ?"
 *   <Term id="yuzer-doseme">yüzer döşemeyi</Term>  → custom inflected text + "?"
 *
 * Inside client components, resolve on the server with `resolveTerm(id, locale)` and render
 * `<TermPopover term={…} />` instead. Unknown ids fail the build.
 */
export async function Term({ id, children }: { id: string; children?: ReactNode }) {
  const locale = (await getLocale()) as Locale;
  return <TermPopover term={resolveTerm(id, locale)}>{children}</TermPopover>;
}
