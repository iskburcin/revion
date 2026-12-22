import { getTranslations } from 'next-intl/server';
import { cn } from '@/lib/utils';

/**
 * The 7-step process of ZARF brief §6.3 as a diagram, not a card grid: one line
 * with numbered nodes, horizontal from `lg`, a vertical timeline on phones and
 * tablets. Steps are grouped into three phases. A dashed node marks the step that
 * runs only where required (measurement). Reusable by the "/nasil-calisiyoruz" page (Z4).
 */
export const PROCESS_STEPS = [
  { key: 'define', phase: 'understand', conditional: false },
  { key: 'assess', phase: 'understand', conditional: false },
  { key: 'measure', phase: 'understand', conditional: true },
  { key: 'design', phase: 'design', conditional: false },
  { key: 'specify', phase: 'design', conditional: false },
  { key: 'install', phase: 'deliver', conditional: false },
  { key: 'verify', phase: 'deliver', conditional: false },
] as const;

export async function ProcessDiagram() {
  const t = await getTranslations('home.process');

  return (
    <div>
      <ol className="lg:grid lg:grid-cols-7">
        {PROCESS_STEPS.map((step, i) => {
          const firstOfPhase = i === 0 || PROCESS_STEPS[i - 1]!.phase !== step.phase;
          const last = i === PROCESS_STEPS.length - 1;
          const phase = t(`phases.${step.phase}`);
          return (
            <li key={step.key} className="flex gap-4 lg:flex-col lg:gap-0">
              {/* lg: phase header row above the line (an invisible spacer keeps the nodes aligned) */}
              <p
                className={cn(
                  'hidden h-5 border-l-2 border-accent pl-2 text-xs leading-5 font-semibold tracking-[0.14em] text-accent uppercase lg:mb-4 lg:block',
                  !firstOfPhase && 'lg:invisible',
                )}
              >
                {firstOfPhase ? phase : '\u00a0'}
              </p>

              {/* the rail: node + connector to the next node */}
              <div aria-hidden="true" className="flex shrink-0 flex-col items-center lg:flex-row">
                {firstOfPhase && <span className="h-6 lg:hidden" />}
                <span
                  className={cn(
                    'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold tabular-nums',
                    step.conditional ? 'border-dashed border-accent bg-bg text-accent' : 'border-accent bg-accent text-accent-ink',
                  )}
                >
                  {i + 1}
                </span>
                <span className={cn('w-px flex-1 bg-border-strong lg:h-px lg:w-auto', last && 'invisible')} />
              </div>

              <div className="min-w-0 flex-1 pb-8 lg:pt-4 lg:pr-5 lg:pb-0">
                {firstOfPhase && <p className="mb-1 h-5 text-xs leading-5 font-semibold tracking-[0.14em] text-accent uppercase lg:hidden">{phase}</p>}
                <h3 className="pt-2.5 text-lg leading-snug font-semibold break-words lg:pt-0">
                  <span className="sr-only">{i + 1}. </span>
                  {t(`steps.${step.key}.title`)}
                </h3>
                <p className="mt-1 text-base text-muted lg:text-sm">
                  {t(`steps.${step.key}.body`)}
                  {step.conditional && <span className="sr-only"> ({t('conditional')})</span>}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="mt-8 flex items-center gap-3 text-sm text-muted">
        <span aria-hidden="true" className="inline-block h-5 w-5 shrink-0 rounded-full border-2 border-dashed border-accent" />
        {t('legend')}
      </p>
    </div>
  );
}
