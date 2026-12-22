import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

/** Text link with an arrow and a 44 px touch target. */
export function MoreLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={cn('inline-flex min-h-11 w-fit items-center gap-2 text-base font-medium text-accent hover:underline', className)}>
      <span className="min-w-0 break-words">{children}</span>
      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
    </Link>
  );
}
