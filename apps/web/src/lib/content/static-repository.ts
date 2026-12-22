import {
  blogPostSchema,
  buildingTypePageSchema,
  caseScenarioSchema,
  contentFlagsSchema,
  legalPageSchema,
  readContentFlags,
  type CaseScenario,
  type ContentFlagReader,
  type LegalPage,
  type LegalPageSlug,
  KNOWN_BUILDING_TYPES,
  doorSchema,
  formDefinitionSchema,
  siteConfigSchema,
  type BlogPost,
  type BuildingTypePage,
  type Door,
  type DoorId,
  type FormDefinition,
  type KnownBuildingType,
  type Locale,
  type ServiceArea,
  type ServicePages,
  type SiteConfig,
  type SystemId,
  type TechnicalSystem,
  type WorkProcess,
  SYSTEM_IDS,
  serviceAreaSchema,
  servicePagesSchema,
  technicalSystemSchema,
  workProcessSchema,
} from '@zarf/schemas';
import {
  buildingTypePages as rawBuildingTypes,
  buildingTypeLabels,
  buildingTypeUnknownHint,
  caseScenarios as rawCases,
  contentFlags as rawFlags,
  doors as rawDoors,
  legacyDoorSlugs as rawLegacySlugs,
  legacyPostSlugs as rawLegacyPostSlugs,
  legalPages as rawLegalPages,
  postsEn,
  postsTr,
  preAnalysisForms,
  preAssessmentNotes,
  scenarioAnswers,
  serviceArea as rawServiceArea,
  servicePages as rawServicePages,
  siteConfig as rawSite,
  technicalSystems as rawSystems,
  workProcess as rawProcess,
} from '@zarf/content';
import { createAppLogger } from '../logger';
import type { BuildingTypeVocabulary, ContentRepository, PreAssessmentContent } from './repository';

const log = createAppLogger('content/static');

export class ContentValidationError extends Error {
  readonly code = 'content_invalid';
  constructor(source: string, issues: string) {
    super(`Invalid content in ${source}: ${issues}`);
    this.name = 'ContentValidationError';
  }
}

/** Parses content with its schema; invalid content fails the build loudly. */
function parse<T>(schema: { safeParse(v: unknown): { success: boolean; data?: T; error?: { message: string } } }, value: unknown, source: string): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    log.error('content validation failed', { source });
    throw new ContentValidationError(source, result.error?.message ?? 'unknown');
  }
  return result.data as T;
}

export interface StaticContentSources {
  readonly site: unknown;
  readonly doors: readonly unknown[];
  readonly forms: readonly unknown[];
  readonly posts: Readonly<Record<Locale, readonly unknown[]>>;
  readonly buildingTypes: readonly unknown[];
  readonly flags?: unknown;
  /** Retired door slug → current door slug. */
  readonly legacyDoorSlugs?: Readonly<Record<string, string>>;
  /** Retired blog slug → knowledge-centre article slug. */
  readonly legacyPostSlugs?: Readonly<Record<string, string>>;
  readonly legalPages?: readonly unknown[];
  readonly cases?: readonly unknown[];
  readonly systems: readonly unknown[];
  readonly process: unknown;
  readonly servicePages: unknown;
  readonly serviceArea: unknown;
}

export const defaultSources: StaticContentSources = {
  site: rawSite,
  doors: rawDoors,
  forms: preAnalysisForms,
  posts: { tr: postsTr, en: postsEn },
  buildingTypes: rawBuildingTypes,
  flags: rawFlags,
  legacyDoorSlugs: rawLegacySlugs,
  legacyPostSlugs: rawLegacyPostSlugs,
  legalPages: rawLegalPages,
  cases: rawCases,
  systems: rawSystems,
  process: rawProcess,
  servicePages: rawServicePages,
  serviceArea: rawServiceArea,
};

export class StaticContentRepository implements ContentRepository {
  private readonly site: SiteConfig;
  private readonly doors: Door[];
  private readonly forms: Map<string, FormDefinition>;
  private readonly posts: Record<Locale, BlogPost[]>;
  private readonly buildingTypes: BuildingTypePage[];
  private readonly flags: ContentFlagReader;
  private readonly legacyDoorSlugs: Readonly<Record<string, string>>;
  private readonly legacyPostSlugs: Readonly<Record<string, string>>;
  private readonly legalPages: LegalPage[];
  private readonly cases: CaseScenario[];
  private readonly systems: TechnicalSystem[];
  private readonly process: WorkProcess;
  private readonly servicePages: ServicePages;
  private readonly serviceArea: ServiceArea;

  constructor(sources: StaticContentSources = defaultSources) {
    this.site = parse<SiteConfig>(siteConfigSchema, sources.site, 'site');
    this.doors = sources.doors
      .map((d, i) => parse<Door>(doorSchema, d, `doors[${i}]`))
      .sort((a, b) => a.order - b.order);
    this.forms = new Map(
      sources.forms.map((f, i) => {
        const form = parse<FormDefinition>(formDefinitionSchema, f, `forms[${i}]`);
        return [form.id, form];
      }),
    );
    const toPosts = (locale: Locale) =>
      sources.posts[locale]
        .map((p, i) => parse<BlogPost>(blogPostSchema, { ...(p as object), locale }, `posts.${locale}[${i}]`))
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    this.posts = { tr: toPosts('tr'), en: toPosts('en') };
    this.buildingTypes = sources.buildingTypes
      .map((b, i) => parse<BuildingTypePage>(buildingTypePageSchema, b, `buildingTypes[${i}]`))
      .sort((a, b) => a.order - b.order);
    this.flags = readContentFlags(parse(contentFlagsSchema, sources.flags ?? {}, 'flags'));
    this.legacyDoorSlugs = sources.legacyDoorSlugs ?? {};
    this.legacyPostSlugs = sources.legacyPostSlugs ?? {};
    this.legalPages = (sources.legalPages ?? [])
      .map((p, i) => parse<LegalPage>(legalPageSchema, p, `legalPages[${i}]`))
      .sort((a, b) => a.order - b.order);
    this.cases = (sources.cases ?? [])
      .map((c, i) => parse<CaseScenario>(caseScenarioSchema, c, `cases[${i}]`))
      .sort((a, b) => a.order - b.order);
    this.systems = sources.systems.map((v, i) => parse<TechnicalSystem>(technicalSystemSchema, v, `systems[${i}]`));
    this.process = parse<WorkProcess>(workProcessSchema, sources.process, 'process');
    this.servicePages = parse<ServicePages>(servicePagesSchema, sources.servicePages, 'servicePages');
    this.serviceArea = parse<ServiceArea>(serviceAreaSchema, sources.serviceArea, 'serviceArea');
    this.assertIntegrity();
    this.assertServicePages();
    log.debug('content loaded', {
      doors: this.doors.length,
      forms: this.forms.size,
      buildingTypes: this.buildingTypes.length,
    });
  }

  /**
   * Cross-references: every door has a form; every known building type has exactly one
   * page with a unique slug, and its related doors exist.
   */
  private assertIntegrity() {
    for (const door of this.doors) {
      if (!this.forms.has(door.formId)) {
        throw new ContentValidationError(`door ${door.id}`, `missing form "${door.formId}"`);
      }
    }
    const doorIds = new Set(this.doors.map((d) => d.id));
    const fail = (issue: string) => {
      log.error('content integrity failed', { issue });
      throw new ContentValidationError('content', issue);
    };
    for (const id of KNOWN_BUILDING_TYPES) {
      const count = this.buildingTypes.filter((b) => b.id === id).length;
      if (count !== 1) fail(`building type "${id}" has ${count} pages (expected 1)`);
    }
    const slugs = new Set(this.buildingTypes.map((b) => b.slug));
    if (slugs.size !== this.buildingTypes.length) fail('duplicate building type slug');
    for (const page of this.buildingTypes) {
      const missing = page.relatedDoors.find((d) => !doorIds.has(d));
      if (missing) fail(`building type "${page.id}" links to unknown door "${missing}"`);
    }
    const doorSlugs = new Set(this.doors.map((d) => d.slug));
    for (const [legacy, target] of Object.entries(this.legacyDoorSlugs)) {
      // Keys become static path segments: same kebab-case rule as door slugs (security review).
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(legacy)) fail(`retired door slug "${legacy}" is not kebab-case`);
      if (doorSlugs.has(legacy)) fail(`retired door slug "${legacy}" is used by a current door`);
      if (!doorSlugs.has(target)) fail(`retired door slug "${legacy}" points to unknown door "${target}"`);
    }
    this.assertPosts(fail);
    if (new Set(this.legalPages.map((p) => p.slug)).size !== this.legalPages.length) fail('duplicate legal page slug');
    if (new Set(this.cases.map((c) => c.slug)).size !== this.cases.length) fail('duplicate case slug');
  }

  /** Every id a service page points at exists, so a renamed scenario fails the build. */
  private assertServicePages() {
    if (this.systems.map((s) => s.id).join() !== SYSTEM_IDS.join())
      throw new ContentValidationError('systems', `expected ${SYSTEM_IDS.join(', ')} in this order`);
    if (new Set(this.systems.map((s) => s.slug)).size !== this.systems.length)
      throw new ContentValidationError('systems', 'duplicate system slug');

    const check = (door: DoorId, kind: 'problems' | 'solutions', ids: readonly string[]) => {
      const known = new Set(this.doors.find((d) => d.id === door)?.[kind].map((x) => x.id));
      const missing = ids.find((id) => !known.has(id));
      if (missing) throw new ContentValidationError(`servicePages.${door}`, `unknown ${kind} id "${missing}"`);
    };
    const { mechanical, building, commercial } = this.servicePages;
    check('mechanical', 'problems', mechanical.equipment.map((e) => e.scenario));
    check('mechanical', 'solutions', mechanical.stages.flatMap((s) => s.solutions));
    check('building', 'problems', building.kinds.flatMap((k) => k.scenarios));
    check('building', 'solutions', building.surfaces.map((s) => s.solution));
    check('commercial', 'problems', commercial.venues.map((v) => v.scenario));
  }

  listTechnicalSystems() {
    return this.systems;
  }

  getTechnicalSystem(id: SystemId) {
    const system = this.systems.find((s) => s.id === id);
    if (!system) throw new ContentValidationError('systems', `unknown system "${id}"`);
    return system;
  }

  getWorkProcess() {
    return this.process;
  }

  getServicePages() {
    return this.servicePages;
  }

  /** Articles: unique slugs, the same set in both languages, and retired slugs that resolve. */
  private assertPosts(fail: (issue: string) => void) {
    const slugs = new Set(this.posts.tr.map((p) => p.slug));
    const english = new Set(this.posts.en.map((p) => p.slug));
    if (slugs.size !== this.posts.tr.length || english.size !== this.posts.en.length) fail('duplicate article slug');
    if (slugs.size !== english.size || [...slugs].some((slug) => !english.has(slug))) fail('articles differ between languages');
    for (const [legacy, target] of Object.entries(this.legacyPostSlugs)) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(legacy)) fail(`retired post slug "${legacy}" is not kebab-case`);
      if (slugs.has(legacy)) fail(`retired post slug "${legacy}" is used by a current article`);
      if (!slugs.has(target)) fail(`retired post slug "${legacy}" points to unknown article "${target}"`);
    }
  }

  getSiteConfig() {
    return this.site;
  }

  getContentFlags() {
    return this.flags;
  }

  getDoorRedirect(legacySlug: string) {
    // Own keys only: "toString" and friends are not retired doors.
    const target = Object.hasOwn(this.legacyDoorSlugs, legacySlug) ? this.legacyDoorSlugs[legacySlug] : undefined;
    return target ? this.getDoorBySlug(target) : undefined;
  }

  listLegacyDoorSlugs() {
    return Object.keys(this.legacyDoorSlugs);
  }

  listLegalPages() {
    return this.legalPages;
  }

  getLegalPage(slug: LegalPageSlug) {
    return this.legalPages.find((p) => p.slug === slug);
  }

  listCaseScenarios(filter: { door?: DoorId } = {}) {
    return filter.door ? this.cases.filter((c) => c.door === filter.door) : this.cases;
  }

  listDoors() {
    return this.doors;
  }

  getDoorBySlug(slug: string) {
    return this.doors.find((d) => d.slug === slug);
  }

  getDoor(id: DoorId) {
    const door = this.doors.find((d) => d.id === id);
    if (!door) throw new ContentValidationError('doors', `unknown door "${id}"`);
    return door;
  }

  getForm(id: string) {
    const form = this.forms.get(id);
    if (!form) throw new ContentValidationError('forms', `unknown form "${id}"`);
    return form;
  }

  listPosts(locale: Locale, filter: { door?: DoorId } = {}) {
    const { door } = filter;
    return door ? this.posts[locale].filter((p) => p.doors.includes(door)) : this.posts[locale];
  }

  getBuildingTypeVocabulary(): BuildingTypeVocabulary {
    return { labels: buildingTypeLabels, unknownHint: buildingTypeUnknownHint };
  }

  getPreAssessmentContent(): PreAssessmentContent {
    return { scenarioAnswers, notes: preAssessmentNotes };
  }

  getPost(locale: Locale, slug: string) {
    return this.posts[locale].find((p) => p.slug === slug);
  }

  getPostRedirect(legacySlug: string) {
    return Object.hasOwn(this.legacyPostSlugs, legacySlug) ? this.legacyPostSlugs[legacySlug] : undefined;
  }

  listLegacyPostSlugs() {
    return Object.keys(this.legacyPostSlugs);
  }

  relatedPosts(post: BlogPost, limit = 3) {
    return this.posts[post.locale]
      .filter((p) => p.slug !== post.slug && p.doors.some((d) => post.doors.includes(d)))
      .sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category))
      .slice(0, limit);
  }

  getServiceArea() {
    return this.serviceArea;
  }

  listBuildingTypes() {
    return this.buildingTypes;
  }

  getBuildingTypeBySlug(slug: string) {
    return this.buildingTypes.find((b) => b.slug === slug);
  }

  getBuildingType(id: KnownBuildingType) {
    const page = this.buildingTypes.find((b) => b.id === id);
    if (!page) throw new ContentValidationError('buildingTypes', `unknown building type "${id}"`);
    return page;
  }
}

let instance: ContentRepository | undefined;

/** Composition root for content (swap the implementation here in phase 2). */
export function getContent(): ContentRepository {
  instance ??= new StaticContentRepository();
  return instance;
}
