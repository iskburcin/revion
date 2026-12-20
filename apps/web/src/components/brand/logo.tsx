import { brandWordmark as w } from '@zarf/content';
import { cn } from '@/lib/utils';

/**
 * ZARF Akustik wordmark (interim Z0 mark, geometry in @zarf/content `brandWordmark`):
 * geometric "ZARF" (A without a crossbar) over letter-spaced "AKUSTİK" between thin rules.
 * Drawn with currentColor so it follows the theme's text colour.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center text-ink', className)} role="img" aria-label="ZARF Akustik">
      <svg viewBox={w.viewBox} className="h-10 w-auto shrink-0" aria-hidden="true" focusable="false">
        <path d={w.letters} fill="none" stroke="currentColor" strokeWidth={w.stroke} strokeLinejoin="bevel" />
        {w.rules.map(([x1, y1, x2, y2]) => (
          <line key={x1} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth={w.ruleStroke} />
        ))}
        <text
          x={w.subline.x}
          y={w.subline.y}
          textAnchor="middle"
          textLength={w.subline.length}
          lengthAdjust="spacing"
          fontSize={w.subline.size}
          fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
          fill="currentColor"
        >
          {w.subline.text}
        </text>
      </svg>
    </span>
  );
}
