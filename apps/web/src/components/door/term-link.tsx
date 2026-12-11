import { CircleHelp } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { knowledgeHref } from '@/lib/paths';
import { cn } from '@/lib/utils';

/**
 * "?" link to a knowledge-centre answer (brief §7.2).
 * HOOK(knowledge-centre): replace the body with the `<Term>` popover (one-sentence
 * explanation + "Devamı →") once that module lands. Callers pass slug + label only, so
 * the swap does not touch the door page.
 */
export function TermLink({ slug, label, compact = false }: { slug: string; label: string; compact?: boolean }) {
  return (
    <Link
      href={knowledgeHref(slug)}
      data-term={slug}
      className={cn(
        'inline-flex min-h-11 items-center gap-1.5 rounded-full text-sm font-medium text-(--door) underline-offset-4 hover:underline',
        compact ? 'min-w-11 justify-center' : 'border border-border bg-surface px-3',
      )}
      aria-label={compact ? label : undefined}
      title={compact ? label : undefined}
    >
      <CircleHelp className="h-4 w-4 shrink-0" aria-hidden="true" />
      {!compact && <span className="break-words">{label}</span>}
    </Link>
  );
}
