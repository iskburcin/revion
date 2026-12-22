import { localize } from '@zarf/schemas';
import { getTranslations } from 'next-intl/server';
import { HomeSection, SectionHeading } from '@/components/home/section-heading';
import { SystemFigure } from '@/components/systems/system-figure';
import { Container } from '@/components/ui/layout';
import { MoreLink } from '@/components/ui/more-link';
import { getContent } from '@/lib/content/static-repository';
import { systemHref } from '@/lib/site-links';
import { cn } from '@/lib/utils';
import {
  BackLink,
  DoorClosing,
  DoorCta,
  DoorSteps,
  pickSolutions,
  PromiseColumns,
  ScenarioLink,
  SolutionRows,
  StructureNotes,
  Terms,
  type DoorPageProps,
} from './door-blocks';

/**
 * Mekanik ve Endüstriyel Akustik (ADR-0025). Reads like a plant document: an equipment
 * schedule first, then the vibration followed from the machine along the pipes into the
 * air, then the data needed to select an isolator.
 */
export async function MechanicalDoor({ door, locale }: DoorPageProps) {
  const t = await getTranslations('door');
  const m = await getTranslations('door.mechanical');
  const drawings = await getTranslations('drawings');
  const content = getContent();
  const { equipment, stages, selection } = content.getServicePages().mechanical;

  return (
    <>
      <section aria-labelledby="door-title" className="border-b border-border">
        <Container className="grid gap-8 pt-6 pb-12 sm:pb-16 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-12">
            <BackLink label={t('back')} />
          </div>
          <div className="min-w-0 lg:col-span-8">
            <p className="text-sm font-semibold tracking-[0.14em] text-accent uppercase">{localize(door.label, locale)}</p>
            <h1 id="door-title" className="mt-4 font-display text-[2rem] leading-[1.1] break-words sm:text-5xl xl:text-6xl">
              {localize(door.hero.title, locale)}
            </h1>
          </div>
          <div className="min-w-0 lg:col-span-4 lg:self-end">
            <p className="text-base text-muted sm:text-lg">{localize(door.hero.subtitle, locale)}</p>
            <DoorCta door={door} className="mt-6" />
          </div>
        </Container>
      </section>

      <HomeSection id="ekipman" labelledBy="schedule-title">
        <Container>
          <SectionHeading id="schedule-title" index={1} kicker={m('scheduleKicker')} title={m('scheduleTitle')} intro={m('scheduleIntro')} />
          {/* One list, laid out as a table from lg: the column heads replace the row labels there. */}
          <div aria-hidden="true" className="mt-10 hidden grid-cols-12 gap-6 border-b border-border-strong pb-2 text-sm font-semibold lg:grid">
            <span className="col-span-3">{m('equipment')}</span>
            <span className="col-span-3">{m('heard')}</span>
            <span className="col-span-2">{m('path')}</span>
            <span className="col-span-4">{m('treatment')}</span>
          </div>
          <ul className="mt-8 border-t border-border lg:mt-0 lg:border-t-0">
            {equipment.map((row) => {
              const problem = door.problems.find((p) => p.id === row.scenario)!;
              return (
                <li key={row.scenario} id={row.scenario} className="scroll-mt-24 border-b border-border py-5 lg:grid lg:grid-cols-12 lg:gap-6">
                  <h3 className="text-xl leading-snug font-semibold break-words lg:col-span-3 lg:text-lg">{localize(problem.title, locale)}</h3>
                  <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:col-span-9 lg:mt-0 lg:grid-cols-9 lg:gap-6">
                    <div className="lg:col-span-3">
                      <dt className="text-sm font-semibold lg:sr-only">{m('heard')}</dt>
                      <dd className="text-base text-muted">{localize(row.heard, locale)}</dd>
                    </div>
                    <div className="lg:col-span-2">
                      <dt className="text-sm font-semibold lg:sr-only">{m('path')}</dt>
                      <dd className="text-base text-muted">{localize(row.path, locale)}</dd>
                    </div>
                    <div className="sm:col-span-2 lg:col-span-4">
                      <dt className="text-sm font-semibold lg:sr-only">{m('treatment')}</dt>
                      <dd className="text-base">
                        {localize(row.treatment, locale)}
                        <span className="mt-1 block">
                          <ScenarioLink door={door} locale={locale} scenario={row.scenario} noise="machine" />
                        </span>
                      </dd>
                    </div>
                  </dl>
                </li>
              );
            })}
          </ul>
        </Container>
      </HomeSection>

      <HomeSection id="titresimin-yolu" labelledBy="route-title" className="bg-surface-2/60">
        <Container>
          <SectionHeading id="route-title" index={2} kicker={m('routeKicker')} title={m('routeTitle')} intro={localize(door.cause.text, locale)}>
            <Terms terms={door.cause.terms} locale={locale} className="mt-4" />
          </SectionHeading>
          {stages.map((stage, i) => {
            const system = content.getTechnicalSystem(stage.system);
            return (
              <article key={stage.id} aria-labelledby={`stage-${stage.id}`} className="mt-14 grid gap-8 lg:grid-cols-12 lg:gap-10">
                <div className={cn('min-w-0 lg:col-span-7', i % 2 === 1 && 'lg:order-2')}>
                  <SystemFigure drawing={system.drawing} locale={locale} caption={drawings('caption')} className="border border-border bg-bg p-3 sm:p-6" />
                </div>
                <div className="min-w-0 lg:col-span-5">
                  <h3 id={`stage-${stage.id}`} className="font-display text-2xl leading-tight break-words sm:text-3xl">
                    {localize(stage.title, locale)}
                  </h3>
                  <p className="mt-3 text-base sm:text-lg">{localize(stage.body, locale)}</p>
                  <SolutionRows items={pickSolutions(door, stage.solutions)} locale={locale} className="mt-6" />
                  <div className="mt-3">
                    <MoreLink href={systemHref(system.slug)}>
                      {t('systemMore')}: {localize(system.title, locale)}
                    </MoreLink>
                  </div>
                </div>
              </article>
            );
          })}
        </Container>
      </HomeSection>

      <HomeSection id="izolator-secimi" labelledBy="selection-title">
        <Container>
          <SectionHeading id="selection-title" index={3} kicker={m('selectionKicker')} title={m('selectionTitle')} intro={m('selectionIntro')} />
          <dl className="mt-10 grid gap-x-10 border-t border-border sm:grid-cols-2 xl:grid-cols-3">
            {selection.map((row) => (
              <div key={row.item.tr} className="border-b border-border py-4">
                <dt className="text-lg font-semibold break-words">{localize(row.item, locale)}</dt>
                <dd className="mt-1 text-base text-muted">{localize(row.why, locale)}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </HomeSection>

      <HomeSection id="surec" labelledBy="steps-title" className="bg-surface-2/60">
        <Container>
          <SectionHeading id="steps-title" index={4} kicker={m('stepsKicker')} title={m('stepsTitle')} />
          <DoorSteps door={door} locale={locale} className="mt-10" />
        </Container>
      </HomeSection>

      <HomeSection id="yapi" labelledBy="structure-title">
        <Container>
          <SectionHeading id="structure-title" index={5} kicker={m('structureKicker')} title={m('structureTitle')} />
          <div className="mt-8">
            <StructureNotes door={door} locale={locale} />
          </div>
          <PromiseColumns door={door} locale={locale} className="mt-16" />
        </Container>
      </HomeSection>

      <DoorClosing door={door} locale={locale} />
    </>
  );
}
