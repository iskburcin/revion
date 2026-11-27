import { cn } from '@/lib/utils';

/**
 * Placeholder wordmark (TODO(client): replace with the official vector logo).
 * The mark is a stylised wave being "cut" by a wall — sound being stopped.
 */
export function Logo({ className, withText = true }: { className?: string; withText?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect width="32" height="32" rx="9" className="fill-ink" />
        <path
          d="M5 16c2.2-5 4.4-5 6.6 0s4.4 5 6.6 0"
          fill="none"
          className="stroke-bg"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <rect x="21" y="7" width="3.2" height="18" rx="1.6" className="fill-accent" />
      </svg>
      {withText && <span className="font-display text-xl font-semibold tracking-tight">Revion</span>}
    </span>
  );
}
