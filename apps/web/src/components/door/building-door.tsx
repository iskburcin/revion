import { localize } from '@zarf/schemas';
import { getTranslations } from 'next-intl/server';
import { HomeSection, SectionHeading } from '@/components/home/section-heading';
import { SystemFigure } from '@/components/systems/system-figure';
import { Container } from '@/components/ui/layout';
import { MoreLink } from '@/components/ui/more-link';
import { getContent } from '@/lib/content/static-repository';
import { systemHref } from '@/lib/site-links';
import {
  BackLink,
  DoorClosing,
  DoorCta,
  pickSolutions,
  PromiseColumns,
  ScenarioLink,
  SolutionRows,
  StructureNotes,
  Terms,
  type DoorPageProps,
} from './door-blocks';

/**
 * Yapı Akustiği ve Ses Yalıtımı (ADR-0025). Starts as a diagnosis: the paths around an
 * insulated wall, the three types of sound, then surface by surface, what bypasses the
 * insulation, the structure, and the specification for projects under construction.
 */
export async function BuildingDoor({ door, locale }: DoorPageProps) {
  const t = await getTranslations('door');
  const m = await getTranslations('door.building');
  const drawings = await getTranslations('drawings');
  const content = getContent();
  const { kinds, surfaces, bridges, roomSchedule } = content.getServicePages().building;
  const flanking = content.getTechnicalSystem('flanking-paths');

  return (
    <>
      <section aria-labelledby="door-title" className="border-b border-border">
        <Container className="grid items-center gap-10 pt-6 pb-12 sm:pb-16 lg:grid-cols-2 lg:gap-14">
          <div className="min-w-0">
            <BackLink label={t('back')} />
            <p className="mt-4 text-sm font-semibold tracking-[0.14em] text-accent uppercase">{localize(door.label, locale)}</p>
            <h1 id="door-title" className="mt-4 font-display text-[2rem] leading-[1.1] break-words sm:text-5xl">
              {localize(door.hero.title, locale)}
            </h1>
            <p className="mt-5 max-w-2xl text-base text-muted sm:text-lg">{localize(door.hero.subtitle, locale)}</p>
            <DoorCta door={door} className="mt-8" />
          </div>
          <SystemFigure drawing={flanking.drawing} locale={locale} caption={`${m('pathsCaption')} ${drawings('caption')}`} />
        </Container>
      </section>

      <HomeSection id="sesin-turu" labelledBy="kinds-title">
        <Container>
          <SectionHeading id="kinds-title" index={1} kicker={m('kindsKicker')} title={m('kindsTitle')} intro={m('kindsIntro')} />
          <div className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-border">
            {kinds.map((kind) => (
              <article key={kind.id} aria-labelledby={`kind-${kind.id}`} className="flex min-w-0 flex-col border-t-2 border-accent pt-4 lg:border-t-0 lg:px-8 lg:pt-0 lg:first:pl-0 lg:last:pr-0">
                <h3 id={`kind-${kind.id}`} className="font-display text-2xl leading-tight break-words">
                  {localize(kind.title, locale)}
                </h3>
                <p className="mt-1 text-base font-medium text-accent">{localize(kind.examples, locale)}</p>
                <dl className="mt-5 flex-1 space-y-4 text-base">
                  {(['clue', 'travels', 'response'] as const).map((key) => (
                    <div key={key}>
                      <dt className="text-sm font-semibold">{m(key)}</dt>
                      <dd className={key === 'response' ? 'mt-0.5' : 'mt-0.5 text-muted'}>{localize(kind[key], locale)}</dd>
                    </div>
                  ))}
                </dl>
                <ul className="mt-5 border-t border-border pt-3">
                  {kind.scenarios.map((scenario) => (
                    <li key={scenario}>
                      <ScenarioLink door={door} locale={locale} scenario={scenario} noise={kind.noise} label={localize(door.problems.find((p) => p.id === scenario)!.title, locale)} />
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Container>
      </HomeSection>

      <HomeSection id="yuzeyler" labelledBy="surfaces-title" className="bg-surface-2/60">
        <Container>
          <SectionHeading id="surfaces-title" index={2} kicker={m('surfacesKicker')} title={m('surfacesTitle')} intro={localize(door.approach, locale)} />
          <div className="mt-6">
            {surfaces.map((surface) => {
              const system = typeof surface.drawing === 'string' ? content.getTechnicalSystem(surface.drawing) : null;
              const drawing = typeof surface.drawing === 'string' ? content.getTechnicalSystem(surface.drawing).drawing : surface.drawing;
              return (
                <article key={surface.id} aria-labelledby={`surface-${surface.id}`} className="grid gap-6 border-b border-border py-10 last:border-b-0 lg:grid-cols-12 lg:gap-10">
                  <div className="min-w-0 lg:col-span-5">
                    <h3 id={`surface-${surface.id}`} className="font-display text-3xl leading-tight sm:text-4xl">
                      {localize(surface.title, locale)}
                    </h3>
                    <p className="mt-3 text-base sm:text-lg">{localize(surface.note, locale)}</p>
                    <SolutionRows items={pickSolutions(door, [surface.solution])} locale={locale} className="mt-5" />
                    {system && (
                      <div className="mt-3">
                        <MoreLink href={systemHref(system.slug)}>
                          {t('systemMore')}: {localize(system.title, locale)}
                        </MoreLink>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 lg:col-span-7">
                    <SystemFigure drawing={drawing} locale={locale} caption={drawings('caption')} className="border border-border bg-bg p-3 sm:p-6" />
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </HomeSection>

      <HomeSection id="ses-kopruleri" labelledBy="bridges-title">
        <Container>
          <SectionHeading id="bridges-title" index={3} kicker={m('bridgesKicker')} title={m('bridgesTitle')} intro={localize(pickSolutions(door, ['sound-bridges'])[0]!.detail!, locale)}>
            <Terms terms={door.cause.terms} locale={locale} className="mt-4" />
          </SectionHeading>
          <ol className="mt-10 grid gap-x-10 border-t border-border md:grid-cols-2">
            {bridges.map((bridge, i) => (
              <li key={bridge.title.tr} className="flex gap-4 border-b border-border py-4">
                <span aria-hidden="true" className="w-7 shrink-0 pt-0.5 font-semibold text-accent tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <h3 className="text-lg leading-snug font-semibold break-words">{localize(bridge.title, locale)}</h3>
                  <p className="mt-1 text-base text-muted">{localize(bridge.body, locale)}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </HomeSection>

      <HomeSection id="yapi" labelledBy="structure-title" className="bg-surface-2/60">
        <Container>
          <SectionHeading id="structure-title" index={4} kicker={m('structureKicker')} title={m('structureTitle')} intro={m('structureIntro')} />
          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-4">
              <SolutionRows items={pickSolutions(door, ['system-layers'])} locale={locale} headingLevel="h3" />
              <div className="mt-3">
                <ScenarioLink door={door} locale={locale} scenario="steel-structure" label={m('steelCta')} />
              </div>
            </div>
            <div className="min-w-0 lg:col-span-8">
              <StructureNotes door={door} locale={locale} showIndex />
            </div>
          </div>
        </Container>
      </HomeSection>

      <HomeSection id="proje" labelledBy="project-title">
        <Container>
          <SectionHeading id="project-title" index={5} kicker={m('projectKicker')} title={m('projectTitle')} />
          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-4">
              <SolutionRows items={pickSolutions(door, ['specification'])} locale={locale} headingLevel="h3" />
              <div className="mt-3">
                <ScenarioLink door={door} locale={locale} scenario="new-build" label={m('projectCta')} />
              </div>
            </div>
            <figure className="min-w-0 lg:col-span-8">
              <div aria-hidden="true" className="hidden grid-cols-[1fr_1.2fr_1fr_2fr] gap-4 border-b border-border-strong pb-2 text-sm font-semibold md:grid">
                {(['room', 'adjacent', 'sound', 'system'] as const).map((key) => (
                  <span key={key}>{m(key)}</span>
                ))}
              </div>
              <ul className="border-t border-border md:border-t-0">
                {roomSchedule.map((row) => (
                  <li key={row.system.tr} className="border-b border-border py-3">
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 md:grid-cols-[1fr_1.2fr_1fr_2fr]">
                      {(['room', 'adjacent', 'sound', 'system'] as const).map((key) => (
                        <div key={key} className="min-w-0">
                          <dt className="text-sm text-muted md:sr-only">{m(key)}</dt>
                          <dd className="text-base break-words">{localize(row[key], locale)}</dd>
                        </div>
                      ))}
                    </dl>
                  </li>
                ))}
              </ul>
              <figcaption className="mt-3 text-base text-muted sm:text-sm">{m('scheduleCaption')}</figcaption>
            </figure>
          </div>
          <PromiseColumns door={door} locale={locale} className="mt-16" />
        </Container>
      </HomeSection>

      <DoorClosing door={door} locale={locale} />
    </>
  );
}
