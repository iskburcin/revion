import {
  blogPostSchema,
  buildingTypePageSchema,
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
  type SiteConfig,
} from '@revion/schemas';
import {
  buildingTypePages as rawBuildingTypes,
  buildingTypeLabels,
  buildingTypeUnknownHint,
  commercialForm,
  doors as rawDoors,
  engineeringForm,
  homeownersForm,
  mechanicalForm,
  postsEn,
  postsTr,
  projectsForm,
  siteConfig as rawSite,
} from '@revion/content';
import { createAppLogger } from '../logger';
import type { BuildingTypeVocabulary, ContentRepository } from './repository';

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
}

export const defaultSources: StaticContentSources = {
  site: rawSite,
  doors: rawDoors,
  forms: [homeownersForm, mechanicalForm, projectsForm, engineeringForm, commercialForm],
  posts: { tr: postsTr, en: postsEn },
  buildingTypes: rawBuildingTypes,
};

export class StaticContentRepository implements ContentRepository {
  private readonly site: SiteConfig;
  private readonly doors: Door[];
  private readonly forms: Map<string, FormDefinition>;
  private readonly posts: Record<Locale, BlogPost[]>;
  private readonly buildingTypes: BuildingTypePage[];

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
    this.assertIntegrity();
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
      log.error('building type integrity failed', { issue });
      throw new ContentValidationError('buildingTypes', issue);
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
  }

  getSiteConfig() {
    return this.site;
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

  getPost(locale: Locale, slug: string) {
    return this.posts[locale].find((p) => p.slug === slug);
  }

  relatedPosts(post: BlogPost, limit = 3) {
    return this.posts[post.locale]
      .filter((p) => p.slug !== post.slug && p.doors.some((d) => post.doors.includes(d)))
      .slice(0, limit);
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
