import { DEFAULT_LOCALE } from '@zarf/schemas';
import { absoluteUrl, asset } from '@/lib/paths';

/**
 * `/` → `/tr/`. Static hosting has no server redirects, so we use a meta
 * refresh (no inline script → CSP friendly) plus a visible fallback link.
 */
export default function RootRedirect() {
  const target = asset(`/${DEFAULT_LOCALE}/`);
  return (
    <html lang={DEFAULT_LOCALE}>
      <head>
        <meta httpEquiv="refresh" content={`0; url=${target}`} />
        <meta name="robots" content="noindex" />
        <link rel="canonical" href={absoluteUrl(`/${DEFAULT_LOCALE}/`)} />
        <title>ZARF Akustik</title>
      </head>
      <body>
        <a href={target}>ZARF Akustik</a>
      </body>
    </html>
  );
}
