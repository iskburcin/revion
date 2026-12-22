import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * One heading pattern for every home section (Swiss grid, brand doc §4): a hairline,
 * a numbered kicker, a strong H2 and an optional intro. The number is decorative.
 */
export function SectionHeading({
  id,
  index,
  kicker,
  title,
  intro,
  className,
  children,
}: {
  id: string;
  index: number;
  kicker: string;
  title: string;
  intro?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn('grid gap-4 border-t-2 border-ink pt-5 lg:grid-cols-12 lg:gap-10', className)}>
      <p className="flex items-baseline gap-3 text-sm font-semibold tracking-[0.14em] text-accent uppercase lg:col-span-3">
        <span aria-hidden="true" className="tabular-nums">
          {String(index).padStart(2, '0')}
        </span>
        {kicker}
      </p>
      <div className="min-w-0 lg:col-span-9">
        <h2 id={id} className="font-display text-3xl leading-tight break-words sm:text-4xl xl:text-5xl">
          {title}
        </h2>
        {intro && <p className="mt-4 max-w-3xl text-base text-muted sm:text-lg">{intro}</p>}
        {children}
      </div>
    </div>
  );
}

/** Section wrapper with the shared vertical rhythm and anchor offset. */
export function HomeSection({ id, labelledBy, className, children }: { id?: string; labelledBy: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn('scroll-mt-20 py-14 sm:py-20', className)}>
      {children}
    </section>
  );
}
