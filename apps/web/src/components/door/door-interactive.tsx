'use client';

import { doorFormHref } from '@zarf/schemas';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { useDoorSelection } from './use-door-selection';

/**
 * General link to the door form. Carries a selection that arrived in the page URL
 * (`?senaryo=`, `?ses=`), so a shared or campaign link still pre-fills the form. The
 * scenario rows on the page link to the form directly (`ScenarioLink`, no JS needed).
 */
export function DoorFormLink({
  slug,
  scenarioIds,
  className,
  children,
}: {
  slug: string;
  scenarioIds: string[];
  className?: string;
  children: ReactNode;
}) {
  const selection = useDoorSelection(scenarioIds);
  return (
    <Link href={doorFormHref(slug, selection)} className={className}>
      {children}
    </Link>
  );
}
