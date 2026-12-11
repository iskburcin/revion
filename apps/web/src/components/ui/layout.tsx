import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  // Wide, fluid container: uses the side space on large screens (client request)
  // while keeping comfortable gutters; long-form text sets its own max width.
  return (
    <div className={cn('mx-auto w-full max-w-[100rem] px-4 sm:px-6 lg:px-10 2xl:px-16', className)}>{children}</div>
  );
}

export function Section({
  title,
  eyebrow,
  children,
  className,
  id,
}: {
  title?: string;
  eyebrow?: string;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} className={cn('scroll-mt-20 py-14 sm:py-20', className)} aria-labelledby={headingId}>
      <Container>
        {eyebrow && <p className="mb-2 text-sm font-medium tracking-wide text-(--door,var(--accent)) uppercase">{eyebrow}</p>}
        {title && (
          <h2 id={headingId} className="mb-8 font-display text-3xl leading-tight sm:text-4xl">
            {title}
          </h2>
        )}
        {children}
      </Container>
    </section>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-2xl border border-border bg-surface p-6 shadow-card', className)}>{children}</div>
  );
}
