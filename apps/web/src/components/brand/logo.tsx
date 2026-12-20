import { brandWordmark as w } from '@zarf/content/brand';
import { cn } from '@/lib/utils';

/**
 * ZARF Akustik wordmark, drawn from the vector master in @zarf/content/brand
 * (ADR-0020): filled "ZARF" (A without a crossbar) over letter-spaced "AKUSTİK"
 * between thin rules. "ZARF" follows the theme's ink and the sub-line the
 * theme's accent (bordeaux on light, crimson on dark); `tone="mono"` draws
 * everything in currentColor (e.g. on a coloured band).
 */
export function Logo({ className, tone = 'brand' }: { className?: string; tone?: 'brand' | 'mono' }) {
  return (
    <span className={cn('inline-flex items-center text-ink', className)} role="img" aria-label="ZARF Akustik">
      <svg viewBox={w.viewBox} className="h-9 w-auto shrink-0 sm:h-10" aria-hidden="true" focusable="false">
        <path d={w.letters} fill="currentColor" />
        <g
          fill="none"
          stroke={tone === 'mono' ? 'currentColor' : 'var(--accent)'}
          strokeWidth={w.subline.stroke}
          strokeLinecap="butt"
          strokeLinejoin="miter"
        >
          {w.subline.glyphs.map((g) => (
            <path key={g.x} transform={g.transform} d={g.d} />
          ))}
          {w.rules.map(([x1, y1, x2]) => (
            <path key={x1} d={`M${x1} ${y1}H${x2}`} strokeWidth={w.ruleStroke} />
          ))}
        </g>
      </svg>
    </span>
  );
}
