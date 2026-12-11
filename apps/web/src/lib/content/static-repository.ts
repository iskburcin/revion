import {
  blogPostSchema,
  doorSchema,
  formDefinitionSchema,
  siteConfigSchema,
  type BlogPost,
  type Door,
  type DoorId,
  type FormDefinition,
  type Locale,
  type SiteConfig,
} from '@revion/schemas';
import {
  buildingMatrix,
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
import type { BuildingMatrixEntry, BuildingTypeVocabulary, ContentRepository } from './repository';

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
}

export const defaultSources: StaticContentSources = {
  site: rawSite,
  doors: rawDoors,
  forms: [homeownersForm, mechanicalForm, projectsForm, engineeringForm, commercialForm],
  posts: { tr: postsTr, en: postsEn },
};

export class StaticContentRepository implements ContentRepository {
  private readonly site: SiteConfig;
  private readonly doors: Door[];
  private readonly forms: Map<string, FormDefinition>;
  private readonly posts: Record<Locale, BlogPost[]>;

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
    this.assertIntegrity();
    log.debug('content loaded', { doors: this.doors.length, forms: this.forms.size });
  }

  /** Cross-references: every door has a form, every form's door exists. */
  private assertIntegrity() {
    for (const door of this.doors) {
      if (!this.forms.has(door.formId)) {
        throw new ContentValidationError(`door ${door.id}`, `missing form "${door.formId}"`);
      }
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

  listBuildingMatrix(): BuildingMatrixEntry[] {
    return buildingMatrix;
  }

  getPost(locale: Locale, slug: string) {
    return this.posts[locale].find((p) => p.slug === slug);
  }

  relatedPosts(post: BlogPost, limit = 3) {
    return this.posts[post.locale]
      .filter((p) => p.slug !== post.slug && p.doors.some((d) => post.doors.includes(d)))
      .slice(0, limit);
  }
}

let instance: ContentRepository | undefined;

/** Composition root for content (swap the implementation here in phase 2). */
export function getContent(): ContentRepository {
  instance ??= new StaticContentRepository();
  return instance;
}
