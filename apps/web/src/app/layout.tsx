import type { ReactNode } from 'react';
import './globals.css';

/**
 * Pass-through root layout. The real <html>/<body> live in app/[locale]/layout.tsx
 * so the `lang` attribute matches the locale (static export, no middleware).
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
