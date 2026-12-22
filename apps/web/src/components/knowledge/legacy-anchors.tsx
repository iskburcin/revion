'use client';

import { useEffect } from 'react';
import { useRouter } from '@/i18n/navigation';

/**
 * Old deep links `/bilgi-merkezi/#<question>` (ADR-0015) open the section or FAQ entry that
 * answers the question now (ADR-0026). `targets` comes from the build, so the hash only
 * selects one of our own paths. Without JavaScript the browser still stops at the hidden
 * anchor beside the right article (see the index page).
 */
export function LegacyAnchors({ targets }: { targets: Readonly<Record<string, string>> }) {
  const router = useRouter();
  useEffect(() => {
    const follow = () => {
      const slug = window.location.hash.slice(1);
      const href = Object.hasOwn(targets, slug) ? targets[slug] : undefined;
      if (href) router.replace(href);
    };
    follow();
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, [router, targets]);
  return null;
}
