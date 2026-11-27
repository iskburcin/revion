import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

/** Locale-aware Link/router. Always use these instead of next/link in pages. */
export const { Link, usePathname, useRouter, getPathname } = createNavigation(routing);
