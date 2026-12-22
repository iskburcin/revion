import { buildingTypeLabels } from '@zarf/content';
import { doorFormHref, KNOWN_BUILDING_TYPES, localize, type Door, type Locale, type NoiseType, type Solution, type TermRef } from '@zarf/schemas';
import { ArrowLeft, ArrowRight, Check, ChevronDown, X } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { PostCard } from '@/components/blog/post-card';
import { FaqList } from '@/components/faq/faq-list';
import { buttonClasses } from '@/components/ui/button';
import { Container } from '@/components/ui/layout';
import { MoreLink } from '@/components/ui/more-link';
import { Link } from '@/i18n/navigation';
import { BUILDING_TYPES_PATH, buildingTypePath } from '@/lib/building-types';
import { getContent } from '@/lib/content/static-repository';
import { ROUTES } from '@/lib/site-links';
import { cn } from '@/lib/utils';
import { DoorFormLink } from './door-interactive';
import { TermLink } from './term-link';

/**
 * Small blocks the three service pages share (ADR-0025). Only the parts that mean the same
 * thing on every door live here; each page decides its own sections and their order.
 */

export interface DoorPageProps {
  door: Door;
  locale: Locale;
}

/** Large buttons that may wrap to two lines on 320 px phones instead of overflowing. */
const WRAPPING = 'h-auto min-h-13 py-3 text-center';

export function BackLink({ label, className }: { label: string; className?: string }) {
  return (
    <Link href="/" className={cn('inline-flex min-h-11 items-center gap-2 text-sm', className ?? 'text-muted hover:text-ink')}>
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {label}
    </Link>
  );
}

/** The page's main action; keeps a `?senaryo=` / `?ses=` that came with the URL. */
export async function DoorCta({ door, className }: { door: Door; className?: string }) {
  const t = await getTranslations('door');
  return (
    <DoorFormLink slug={door.slug} scenarioIds={door.problems.map((p) => p.id)} className={buttonClasses('primary', 'lg', cn(WRAPPING, 'w-full sm:w-auto', className))}>
      {t('ctaButton')}
      <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
    </DoorFormLink>
  );
}

/** One scenario → the form, pre-filled. A plain link: works without JS. */
export async function ScenarioLink({ door, scenario, noise, locale, label }: DoorPageProps & { scenario: string; noise?: NoiseType; label?: string }) {
  const t = await getTranslations('door');
  const problem = door.problems.find((p) => p.id === scenario);
  if (!problem) throw new Error(`ScenarioLink: ${door.id} has no scenario "${scenario}"`);
  const title = localize(problem.title, locale);
  return (
    <MoreLink href={doorFormHref(door.slug, { scenario, ...(noise ? { noise } : {}) })}>
      {label ?? t('scenarioCta')}
      {label !== title && <span className="sr-only">: {title}</span>}
    </MoreLink>
  );
}

export function Terms({ terms, locale, className }: { terms: readonly TermRef[]; locale: Locale; className?: string }) {
  if (terms.length === 0) return null;
  return (
    <ul className={cn('flex flex-wrap gap-2', className)}>
      {terms.map((term) => (
        <li key={term.slug}>
          <TermLink slug={term.slug} label={localize(term.label, locale)} />
        </li>
      ))}
    </ul>
  );
}

/** Solutions as hairline rows: name, what it does, and the detail in plain sight. */
export function SolutionRows({ items, locale, headingLevel: Heading = 'h4', className }: { items: readonly Solution[]; locale: Locale; headingLevel?: 'h3' | 'h4'; className?: string }) {
  return (
    <ul className={cn('divide-y divide-border border-y border-border', className)}>
      {items.map((item) => (
        <li key={item.id} className="py-4">
          <Heading className="text-lg leading-snug font-semibold break-words">{localize(item.title, locale)}</Heading>
          <p className="mt-1 text-base">{localize(item.summary, locale)}</p>
          {item.detail && <p className="mt-2 text-base text-muted">{localize(item.detail, locale)}</p>}
          <Terms terms={item.terms} locale={locale} className="mt-3" />
        </li>
      ))}
    </ul>
  );
}

/** Solutions by id, in the given order. A renamed id fails the build instead of leaving a gap. */
export function pickSolutions(door: Door, ids: readonly string[]): Solution[] {
  return ids.map((id) => {
    const solution = door.solutions.find((s) => s.id === id);
    if (!solution) throw new Error(`pickSolutions: ${door.id} has no solution "${id}"`);
    return solution;
  });
}

/**
 * "Yapı tipine göre fark": what changes per structural system, as native disclosures.
 * `showIndex` adds links to all building-type pages (building acoustics door).
 */
export async function StructureNotes({ door, locale, showIndex = false }: DoorPageProps & { showIndex?: boolean }) {
  const t = await getTranslations('door');
  const content = getContent();
  const types = KNOWN_BUILDING_TYPES.filter((id) => door.variants[id]);
  return (
    <div>
      <div className="divide-y divide-border border-y border-border">
        {types.map((id) => {
          const variant = door.variants[id]!;
          const label = localize(buildingTypeLabels[id], locale);
          return (
            <details key={id} className="group" data-building-type={id}>
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 break-words">{label}</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-accent transition group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
              </summary>
              <dl className="grid gap-4 pb-2 md:grid-cols-2 md:gap-10">
                <div>
                  <dt className="text-sm font-semibold">{t('structureCause')}</dt>
                  <dd className="mt-1 text-base text-muted">{localize(variant.cause, locale)}</dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold">{t('structureApproach')}</dt>
                  <dd className="mt-1 text-base">{localize(variant.approach, locale)}</dd>
                </div>
              </dl>
              <div className="pb-4">
                <MoreLink href={buildingTypePath(content.getBuildingType(id))}>{t('structureLink', { type: label })}</MoreLink>
              </div>
            </details>
          );
        })}
      </div>
      <p className="mt-4 text-base text-muted sm:text-sm">{t('structureNote')}</p>
      {showIndex && <MoreLink href={BUILDING_TYPES_PATH}>{t('structureAll')}</MoreLink>}
    </div>
  );
}

/** What the shared process means on this door, with a link to all seven steps. */
export async function DoorSteps({ door, locale, className }: DoorPageProps & { className?: string }) {
  const t = await getTranslations('door');
  return (
    <div className={className}>
      <ol className="grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-4">
        {door.process.map((item) => (
          <li key={item.title.tr} className="border-t-2 border-accent pt-3">
            <h3 className="text-lg font-semibold break-words">{localize(item.title, locale)}</h3>
            <p className="mt-1 text-base text-muted">{localize(item.body, locale)}</p>
          </li>
        ))}
      </ol>
      <div className="mt-6">
        <MoreLink href={ROUTES.howWeWork}>{t('stepsMore')}</MoreLink>
      </div>
    </div>
  );
}

/** "Ne vaat ederiz, ne etmeyiz". */
export async function PromiseColumns({ door, locale, className }: DoorPageProps & { className?: string }) {
  const t = await getTranslations('door');
  const lists = [
    { key: 'will', title: t('promiseWill'), items: door.promise.will, Mark: Check, tone: 'text-accent' },
    { key: 'wont', title: t('promiseWont'), items: door.promise.wont, Mark: X, tone: 'text-muted' },
  ] as const;
  return (
    <section aria-labelledby="promise-title" className={cn('border-t-2 border-ink pt-5', className)}>
      <h2 id="promise-title" className="font-display text-2xl leading-tight break-words sm:text-3xl">
        {t('promiseTitle')}
      </h2>
      <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-10">
        {lists.map(({ key, title, items, Mark, tone }) => (
          <div key={key}>
            <h3 className="text-sm font-semibold tracking-[0.14em] text-muted uppercase">{title}</h3>
            <ul className="mt-3 divide-y divide-border border-t border-border">
              {items.map((item) => (
                <li key={item.tr} className="flex gap-3 py-3">
                  <Mark className={cn('mt-1 h-5 w-5 shrink-0', tone)} aria-hidden="true" />
                  <span>{localize(item, locale)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Page end, the same on every door: questions, guides, the action and the other services. */
export async function DoorClosing({ door, locale }: DoorPageProps) {
  const t = await getTranslations('door');
  const content = getContent();
  const guides = content.listPosts(locale, { door: door.id }).slice(0, 3);
  const others = content.listDoors().filter((d) => d.id !== door.id);
  return (
    <>
      <div id="sss" className="scroll-mt-20 py-14 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-7">
            <FaqList items={door.faqs} locale={locale} title={t('faqTitle')} id={`faq-${door.id}`} moreLabel={t('faqMore')} />
          </div>
          <section aria-labelledby="door-cta-title" className="min-w-0 self-start border-t-4 border-accent pt-6 lg:col-span-5">
            <h2 id="door-cta-title" className="font-display text-3xl leading-tight break-words sm:text-4xl">
              {t('ctaTitle')}
            </h2>
            <p className="mt-4 text-base text-muted sm:text-lg">{t('ctaBody')}</p>
            <DoorCta door={door} className="mt-6" />
            <nav aria-label={t('otherServices')} className="mt-10 border-t border-border pt-4">
              <p className="text-sm font-semibold">{t('otherServices')}</p>
              <ul className="mt-1">
                {others.map((other) => (
                  <li key={other.id}>
                    <MoreLink href={`/${other.slug}`}>{localize(other.label, locale)}</MoreLink>
                  </li>
                ))}
              </ul>
            </nav>
          </section>
        </Container>
      </div>

      {guides.length > 0 && (
        <section id="guides" aria-labelledby="guides-title" className="scroll-mt-20 border-t border-border py-14 sm:py-20">
          <Container>
            <h2 id="guides-title" className="font-display text-2xl leading-tight sm:text-3xl">
              {t('guidesTitle')}
            </h2>
            <ul className="mt-6 grid gap-5 md:grid-cols-3">
              {guides.map((post) => (
                <li key={post.slug}>
                  <PostCard post={post} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
