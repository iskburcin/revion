import { asset } from '@/lib/paths';

/** Static 404 (GitHub Pages serves out/404.html). Bilingual because no locale is known. */
export default function NotFound() {
  return (
    <html lang="tr">
      <head>
        <title>Sayfa bulunamadı · ZARF Akustik</title>
      </head>
      <body style={{ fontFamily: 'system-ui, sans-serif', display: 'grid', placeItems: 'center', minHeight: '100vh', margin: 0, background: '#f4f2ed', color: '#19191b' }}>
        <main style={{ textAlign: 'center', padding: 24 }}>
          <h1 style={{ fontSize: 28 }}>Sayfa bulunamadı · Page not found</h1>
          <p>
            <a href={asset('/tr/')}>Ana sayfa</a> · <a href={asset('/en/')}>Home</a>
          </p>
        </main>
      </body>
    </html>
  );
}
