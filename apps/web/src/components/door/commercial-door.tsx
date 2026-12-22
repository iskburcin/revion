import { localize } from '@zarf/schemas';
import { Check, X } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { HomeSection, SectionHeading } from '@/components/home/section-heading';
import { SystemFigure } from '@/components/systems/system-figure';
import { Container } from '@/components/ui/layout';
import { getContent } from '@/lib/content/static-repository';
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
 * Ticari ve Özel Mekân Akustiği (ADR-0025). Built on one distinction: insulation and room
 * acoustics are two jobs. The dark opening states it, every venue is then read on both
 * axes, and box-in-box and reverberation each get their own chapter.
 */
export async function CommercialDoor({ door, locale }: DoorPageProps) {
  const t = await getTranslations('door');
  const m = await getTranslations('door.commercial');
  const drawings = await getTranslations('drawings');
  const { jobs, venues, boxInBox, reverberation } = getContent().getServicePages().commercial;

  return (
    <>
      <section aria-labelledby="door-title" className="bg-ink text-bg dark:bg-surface-2 dark:text-ink">
        <Container className="pt-6 pb-12 sm:pb-16">
          <BackLink label={t('back')} className="opacity-80 hover:opacity-100 focus-visible:outline-bg dark:focus-visible:outline-(--focus)" />
          <p className="mt-4 text-sm font-semibold tracking-[0.14em] uppercase opacity-80">{localize(door.label, locale)}</p>
          <h1 id="door-title" className="mt-4 max-w-5xl font-display text-[2rem] leading-[1.1] break-words sm:text-5xl xl:text-6xl">
            {localize(door.hero.title, locale)}
          </h1>
          <p className="mt-5 max-w-2xl text-base opacity-85 sm:text-lg">{localize(door.hero.subtitle, locale)}</p>
          <DoorCta door={door} className="mt-8 focus-visible:outline-bg dark:focus-visible:outline-(--focus)" />
        </Container>
      </section>

      <HomeSection id="iki-is" labelledBy="jobs-title">
        <Container>
          <h2 id="jobs-title" className="font-display text-3xl leading-tight break-words sm:text-4xl xl:text-5xl">
            {m('jobsTitle')}
          </h2>
          <div className="mt-8 grid border-y-2 border-ink md:grid-cols-2 md:divide-x-2 md:divide-ink">
            {jobs.map((job) => (
              <article key={job.id} aria-labelledby={`job-${job.id}`} className="min-w-0 border-b border-border py-6 last:border-b-0 md:border-b-0 md:px-8 md:first:pl-0 md:last:pr-0">
                <p className="font-display text-xl leading-snug text-accent sm:text-2xl">{localize(job.question, locale)}</p>
                <h3 id={`job-${job.id}`} className="mt-4 text-lg font-semibold break-words">
                  {localize(job.title, locale)}
                </h3>
                <p className="mt-2 text-base text-muted">{localize(job.body, locale)}</p>
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-base font-medium">
                  {job.means.map((item) => (
                    <li key={item.tr} className="flex items-center gap-2">
                      <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-accent" />
                      {localize(item, locale)}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="mt-6 max-w-3xl text-base font-medium sm:text-lg">{m('jobsNote')}</p>
        </Container>
      </HomeSection>

      <HomeSection id="mekanlar" labelledBy="venues-title" className="bg-surface-2/60">
        <Container>
          <SectionHeading id="venues-title" index={1} kicker={m('venuesKicker')} title={m('venuesTitle')} intro={localize(door.cause.text, locale)}>
            <Terms terms={door.cause.terms} locale={locale} className="mt-4" />
          </SectionHeading>
          <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-2">
            {venues.map((venue) => {
              const problem = door.problems.find((p) => p.id === venue.scenario)!;
              return (
                <article key={venue.scenario} id={venue.scenario} aria-labelledby={`venue-${venue.scenario}`} className="flex min-w-0 scroll-mt-24 flex-col border-t border-border-strong pt-4">
                  <h3 id={`venue-${venue.scenario}`} className="font-display text-2xl leading-tight break-words sm:text-3xl">
                    {localize(problem.title, locale)}
                  </h3>
                  <dl className="mt-4 grid flex-1 content-start gap-4 text-base sm:grid-cols-2 sm:gap-6">
                    <div>
                      <dt className="text-sm font-semibold text-accent">{m('outward')}</dt>
                      <dd className="mt-1">{localize(venue.outward, locale)}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-semibold text-accent">{m('inward')}</dt>
                      <dd className="mt-1">{localize(venue.inward, locale)}</dd>
                    </div>
                  </dl>
                  <div className="mt-2">
                    <ScenarioLink door={door} locale={locale} scenario={venue.scenario} />
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </HomeSection>

      <HomeSection id="box-in-box" labelledBy="box-title">
        <Container>
          <SectionHeading id="box-title" index={2} kicker={m('boxKicker')} title={m('boxTitle')} intro={localize(pickSolutions(door, ['room-in-room'])[0]!.detail!, locale)} />
          <SystemFigure drawing={boxInBox.drawing} locale={locale} caption={drawings('caption')} legend="side" className="mt-10" />
          <div className="mt-10 grid gap-8 md:grid-cols-2 md:gap-10">
            {(
              [
                ['whenNeeded', Check, 'text-accent'],
                ['whenNot', X, 'text-muted'],
              ] as const
            ).map(([key, Mark, tone]) => (
              <div key={key}>
                <h3 className="text-lg font-semibold">{m(key)}</h3>
                <ul className="mt-3 divide-y divide-border border-t border-border">
                  {boxInBox[key].map((item) => (
                    <li key={item.tr} className="flex gap-3 py-3">
                      <Mark className={`mt-1 h-5 w-5 shrink-0 ${tone}`} aria-hidden="true" />
                      <span>{localize(item, locale)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </HomeSection>

      <HomeSection id="yanki-kontrolu" labelledBy="reverb-title" className="bg-surface-2/60">
        <Container>
          <SectionHeading id="reverb-title" index={3} kicker={m('reverbKicker')} title={m('reverbTitle')} intro={localize(pickSolutions(door, ['room-acoustics'])[0]!.detail!, locale)} />
          <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="min-w-0 space-y-8">
              {reverberation.materials.map((material) => (
                <article key={material.name.tr} className="border-l-2 border-accent pl-4 sm:pl-6">
                  <h3 className="text-lg leading-snug font-semibold break-words">{localize(material.name, locale)}</h3>
                  <dl className="mt-2 space-y-2 text-base">
                    <div>
                      <dt className="text-sm font-semibold">{m('use')}</dt>
                      <dd className="text-muted">{localize(material.use, locale)}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-semibold">{m('limit')}</dt>
                      <dd className="text-muted">{localize(material.limit, locale)}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
            <div className="min-w-0">
              <SystemFigure drawing={reverberation.drawing} locale={locale} caption={drawings('caption')} />
              {door.note && <p className="mt-6 border-t border-border pt-4 text-base">{localize(door.note, locale)}</p>}
            </div>
          </div>
        </Container>
      </HomeSection>

      <HomeSection id="yalitim" labelledBy="parts-title">
        <Container className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-4">
            <div className="border-t-2 border-ink pt-5 lg:sticky lg:top-24">
              <p className="text-sm font-semibold tracking-[0.14em] text-accent uppercase">{m('partsKicker')}</p>
              <h2 id="parts-title" className="mt-3 font-display text-3xl leading-tight break-words sm:text-4xl">
                {m('partsTitle')}
              </h2>
            </div>
          </div>
          <SolutionRows items={pickSolutions(door, ['walls-ceilings', 'floors', 'doors-ventilation', 'machinery'])} locale={locale} headingLevel="h3" className="min-w-0 lg:col-span-8" />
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
