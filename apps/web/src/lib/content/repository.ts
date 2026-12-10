import type {
  BlogPost,
  BuildingTypePage,
  Door,
  DoorId,
  FormDefinition,
  KnownBuildingType,
  Locale,
  SiteConfig,
} from '@revion/schemas';

/**
 * ContentRepository port. Pages depend on this interface only.
 * Phase 1: StaticContentRepository (typed files in src/content, validated at build).
 * Phase 2: PayloadContentRepository (CMS REST/GraphQL, fetched at build + revalidation webhook).
 */
export interface ContentRepository {
  getSiteConfig(): SiteConfig;
  listDoors(): Door[];
  getDoorBySlug(slug: string): Door | undefined;
  getDoor(id: DoorId): Door;
  getForm(id: string): FormDefinition;
  listPosts(locale: Locale, filter?: { door?: DoorId }): BlogPost[];
  getPost(locale: Locale, slug: string): BlogPost | undefined;
  /** Posts sharing a door with `post`, newest first. */
  relatedPosts(post: BlogPost, limit?: number): BlogPost[];
  /** The six building-type pages (brief §6), in display order. */
  listBuildingTypes(): BuildingTypePage[];
  getBuildingTypeBySlug(slug: string): BuildingTypePage | undefined;
  getBuildingType(id: KnownBuildingType): BuildingTypePage;
}
