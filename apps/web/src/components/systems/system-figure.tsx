import { localize, type Drawing, type Locale } from '@zarf/schemas';
import { cn } from '@/lib/utils';
import { Callout, DrawingDefs, fills } from './drawing-kit';
import { DRAWINGS, SHEET } from './drawings';

/**
 * A technical section with its numbered legend (ADR-0025). The SVG is one labelled image;
 * every word lives in the HTML legend, so it is translatable, selectable and stays at body
 * size on phones. `context` keeps SVG ids unique when a page shows several drawings.
 */
export function SystemFigure({
  drawing,
  locale,
  caption,
  context = 'sys',
  legend = 'below',
  className,
}: {
  drawing: Drawing;
  locale: Locale;
  /** "Şematik kesit, ölçeksizdir…" */
  caption: string;
  context?: string;
  /** `side`: legend beside the drawing from `md` (wide slots only). */
  legend?: 'below' | 'side';
  className?: string;
}) {
  const id = `${context}-${drawing.id}`;
  const { body, callouts } = DRAWINGS[drawing.id];
  const side = legend === 'side';
  return (
    <figure className={cn('min-w-0', side && 'md:grid md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-center md:gap-8', className)}>
      <svg viewBox={`0 0 ${SHEET.width} ${SHEET.height}`} role="img" aria-label={localize(drawing.alt, locale)} className="h-auto w-full text-ink">
        <DrawingDefs id={id} />
        {body(fills(id))}
        {callouts.map((point, i) => (
          <Callout key={i} n={i + 1} {...point} />
        ))}
      </svg>
      <figcaption className={cn('border-t border-border pt-3', side ? 'mt-4 md:mt-0' : 'mt-4')}>
        <ol className={cn('grid gap-x-6 gap-y-1.5 text-base sm:text-sm', !side && 'sm:grid-cols-2')}>
          {drawing.parts.map((part, i) => (
            <li key={part.tr} className="flex gap-2">
              <span aria-hidden="true" className="w-4 shrink-0 font-semibold text-accent tabular-nums">
                {i + 1}
              </span>
              <span className="min-w-0 break-words">{localize(part, locale)}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-muted">{caption}</p>
      </figcaption>
    </figure>
  );
}
