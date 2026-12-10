import { cn } from '@/lib/utils';

/** The pulse of the official Revion logo (a vibration signal running into the wordmark). */
export const PULSE_POINTS = '0,20 9,20 11,15 13,24 15,3 18,37 21,9 24,29 26,20 30,20';

/**
 * Official Revion wordmark (client logo, 2026-12-10; original: /brand/revion-logo-original.png):
 * red vibration pulse + heavy condensed "REVION". The pulse keeps the brand red in both
 * themes; the wordmark follows the text colour so it stays readable in dark mode.
 */
export function Logo({ className, withText = true }: { className?: string; withText?: boolean }) {
  return (
    <span className={cn('inline-flex items-center', className)} role="img" aria-label="Revion">
      <svg viewBox="0 0 30 40" className="h-8 w-auto shrink-0" aria-hidden="true">
        <polyline
          points={PULSE_POINTS}
          fill="none"
          className="stroke-brand-pulse"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {withText && (
        <>
          <span
            aria-hidden="true"
            className="font-wordmark text-[1.75rem] leading-none tracking-wide text-ink"
          >
            {/* Literal capitals: CSS uppercase in Turkish would render "REVİON". */}
            REVION
          </span>
          <svg viewBox="0 0 12 40" className="h-8 w-3 shrink-0" aria-hidden="true">
            <line
              x1="0"
              y1="20"
              x2="12"
              y2="20"
              className="stroke-brand-pulse"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </>
      )}
    </span>
  );
}
