import type {
  BlogPost,
  CaseScenario,
  ContentFlagReader,
  LegalPage,
  LegalPageSlug,
  BuildingTypePage,
  BuildingType,
  Door,
  DoorId,
  FormDefinition,
  KnownBuildingType,
  Locale,
  LocalizedString,
  SiteConfig,
} from '@zarf/schemas';

/** Labels for the shared building-type vocabulary (ADR-0013). */
export interface BuildingTypeVocabulary {
  labels: Record<BuildingType, LocalizedString>;
  /** Hint next to "Bilmiyorum" (brief §6). */
  unknownHint: LocalizedString;
}

/**
 * ContentRepository port. Pages depend on this interface only.
 * Phase 1: StaticContentRepository (typed files in src/content, validated at build).
 * Phase 2: PayloadContentRepository (CMS REST/GraphQL, fetched at build + revalidation webhook).
 */
export interface ContentRepository {
  getSiteConfig(): SiteConfig;
  /** Owner-switched flags (payment badges, installments, accredited partner); all off by default. */
  getContentFlags(): ContentFlagReader;
  listDoors(): Door[];
  getDoorBySlug(slug: string): Door | undefined;
  /** Current door for a retired door slug (ADR-0021), for the redirect pages. */
  getDoorRedirect(legacySlug: string): Door | undefined;
  /** Retired door slugs that get a redirect page. */
  listLegacyDoorSlugs(): string[];
  /** Corporate and legal pages in footer order (drafts until lawyer approval). */
  listLegalPages(): LegalPage[];
  getLegalPage(slug: LegalPageSlug): LegalPage | undefined;
  /** Case cards (illustrative scenarios and, later, permitted real cases), in display order. */
  listCaseScenarios(filter?: { door?: DoorId }): CaseScenario[];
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
  getBuildingTypeVocabulary(): BuildingTypeVocabulary;
}
