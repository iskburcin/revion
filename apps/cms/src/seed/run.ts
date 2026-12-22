/**
 * Seeds the CMS with the phase-1 content (doors, packages, forms, blog posts,
 * site settings + flags, legal page drafts, case scenarios) so the admin opens with real data. Idempotent: existing
 * records (matched by key/slug) are updated, not duplicated.
 *
 *   pnpm --filter @zarf/cms seed
 */
import { getPayload, type Payload } from 'payload';
import {
  caseScenarioSchema,
  contentFlagsSchema,
  formDefinitionSchema,
  isUntouchedLegalPlaceholder,
  legalPageSchema,
  type DoorInput,
  type LocalizedString,
} from '@zarf/schemas';
import config from '../payload.config';
import { createCmsLogger } from '../lib/logger';
import { planBlogCategories } from '../lib/category-backfill';
import { fromFormDefinition } from '../forms/to-form-definition';
import { saveBuilderDoc } from '../forms/persist';
// Phase-1 content (packages/content) seeds a fresh environment.
import {
  caseScenarios,
  contentFlags,
  preAnalysisForms,
  doors,
  legacyPostSlugs,
  legalPages,
  postsEn,
  postsTr,
  siteConfig,
} from '@zarf/content';

const log = createCmsLogger('seed');
type Locale = 'tr' | 'en';
const LOCALES: Locale[] = ['tr', 'en'];

async function upsert(
  payload: Payload,
  collection: string,
  where: Record<string, unknown>,
  data: Record<string, unknown>,
  locale: Locale,
) {
  const { docs } = await payload.find({
    collection: collection as never,
    where: where as never,
    limit: 1,
    overrideAccess: true,
    locale,
  });
  if (docs[0]) {
    return payload.update({
      collection: collection as never,
      id: (docs[0] as { id: string }).id,
      data: data as never,
      overrideAccess: true,
      locale,
    });
  }
  return payload.create({
    collection: collection as never,
    data: data as never,
    overrideAccess: true,
    locale,
  });
}

const pick = (value: LocalizedString, locale: Locale) => value[locale];
const cards = (items: DoorInput['problems'], locale: Locale) =>
  items.map((i) => ({
    key: i.id,
    icon: i.icon,
    title: pick(i.title, locale),
    summary: pick(i.summary, locale),
  }));

/** Forms go through the visual builder (fromFormDefinition), so the admin opens with editable steps. */
async function seedForms(payload: Payload) {
  const ids: Record<string, string | number> = {};
  const posts = await payload.find({
    collection: 'blog-posts',
    limit: 200,
    depth: 0,
    overrideAccess: true,
  });
  const postIdBySlug = new Map(
    posts.docs.map((p) => [(p as { slug: string }).slug, (p as { id: string | number }).id]),
  );
  for (const raw of preAnalysisForms) {
    const definition = formDefinitionSchema.parse(raw);
    const { docs } = await payload.find({
      collection: 'form-definitions',
      where: { formKey: { equals: definition.id } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const existing = docs[0] as { id: string | number; lockedAt?: string | null; version?: number | null } | undefined;
    if (existing?.lockedAt) {
      // ADR-0023: the website posts the content version; an older locked form answers 409.
      if ((existing.version ?? 0) < definition.version)
        log.warn('locked form is older than the website form: leads will get 409 form_outdated until it is unlocked and re-seeded', {
          formKey: definition.id,
          stored: existing.version,
          content: definition.version,
        });
      else log.info('form locked, seed skipped', { formKey: definition.id });
      ids[definition.id] = existing.id;
      continue;
    }
    const builder = fromFormDefinition(definition, {
      // Form guides may still name a retired post (ADR-0026).
      blogIdBySlug: (slug) => postIdBySlug.get(legacyPostSlugs[slug] ?? slug),
    });
    ids[definition.id] = await saveBuilderDoc(payload, builder, {
      id: existing?.id,
      extra: { isActive: true },
    });
  }
  return ids;
}

async function seedDoors(payload: Payload, formIds: Record<string, string | number>) {
  for (const door of doors) {
    for (const locale of LOCALES) {
      await upsert(
        payload,
        'doors',
        { key: { equals: door.id } },
        {
          key: door.id,
          slug: door.slug,
          order: door.order,
          icon: door.icon,
          isPublished: true,
          label: pick(door.label, locale),
          teaser: pick(door.teaser, locale),
          scope: door.scope.map((item) => ({ item: pick(item, locale) })),
          hero: {
            title: pick(door.hero.title, locale),
            subtitle: pick(door.hero.subtitle, locale),
          },
          problems: cards(door.problems, locale),
          solutions: cards(door.solutions, locale),
          process: door.process.map((p) => ({
            title: pick(p.title, locale),
            body: pick(p.body, locale),
          })),
          faqs: (door.faqs ?? []).map((f) => ({
            question: pick(f.question, locale),
            answer: pick(f.answer, locale),
          })),
          form: formIds[door.formId],
        },
        locale,
      );
    }
    for (const [order, pkg] of (door.packages ?? []).entries()) {
      for (const locale of LOCALES) {
        await upsert(
          payload,
          'packages',
          { and: [{ door: { equals: door.id } }, { key: { equals: pkg.id } }] },
          {
            door: door.id,
            key: pkg.id,
            order,
            isPublished: true,
            name: pick(pkg.name, locale),
            summary: pick(pkg.summary, locale),
            durationMin: pkg.durationDays.min,
            durationMax: pkg.durationDays.max,
            features: pkg.features.map((f) => ({ text: pick(f, locale) })),
            highlighted: pkg.highlighted ?? false,
            priceDisplay: 'hidden',
          },
          locale,
        );
      }
    }
  }
}

/** Blog categories from the phase-1 free-text pairs (same planner as the migration). Returns post slug → category ids. */
async function seedCategories(payload: Payload): Promise<Map<string, (string | number)[]>> {
  const enBySlug = new Map(postsEn.map((p) => [p.slug, p.category]));
  const slugs = postsTr.map((p) => p.slug);
  const plan = planBlogCategories(
    postsTr.map((p, i) => ({ postId: i, tr: p.category, en: enBySlug.get(p.slug) ?? null })),
  );
  const byPost = new Map<string, (string | number)[]>();
  for (const cat of plan) {
    let id: string | number | undefined;
    for (const locale of LOCALES) {
      const doc = await upsert(
        payload,
        'categories',
        id ? { id: { equals: id } } : { slug: { equals: cat.slug.tr } },
        { name: cat.name[locale], slug: cat.slug[locale], scope: 'blog', isPublished: true },
        locale,
      );
      id = (doc as { id: string | number }).id;
    }
    for (const index of cat.postIds)
      byPost.set(slugs[index]!, [...(byPost.get(slugs[index]!) ?? []), id!]);
  }
  return byPost;
}

async function seedPosts(payload: Payload) {
  const categories = await seedCategories(payload);
  for (const [locale, posts] of [
    ['tr', postsTr],
    ['en', postsEn],
  ] as const) {
    for (const post of posts) {
      await upsert(
        payload,
        'blog-posts',
        { slug: { equals: post.slug } },
        {
          slug: post.slug,
          title: post.title,
          excerpt: post.excerpt,
          body: post.body,
          doors: post.doors,
          category: post.category,
          categories: categories.get(post.slug) ?? [],
          tags: post.tags ?? [],
          publishedAt: post.publishedAt,
          readingMinutes: post.readingMinutes,
          seo: { title: post.seo?.title, description: post.seo?.description },
          _status: 'published',
        },
        locale,
      );
    }
  }
}

/** Retired posts (ADR-0026) whose replacement article is not in the database yet. */
async function findPostsToRetire(payload: Payload): Promise<string[]> {
  const { docs } = await payload.find({
    collection: 'blog-posts',
    where: { slug: { in: Object.values(legacyPostSlugs) } },
    limit: 100,
    depth: 0,
    overrideAccess: true,
  });
  const existing = new Set(docs.map((doc) => doc.slug));
  return Object.keys(legacyPostSlugs).filter((slug) => !existing.has(legacyPostSlugs[slug]!));
}

/**
 * Sets merged posts back to draft, once: on the seed that first adds their replacement. A post
 * an editor publishes again later stays published. Nothing is deleted.
 */
async function retirePosts(payload: Payload, slugs: string[]) {
  if (slugs.length === 0) return;
  const { docs } = await payload.find({
    collection: 'blog-posts',
    where: { and: [{ slug: { in: slugs } }, { _status: { equals: 'published' } }] },
    limit: 100,
    depth: 0,
    overrideAccess: true,
  });
  for (const doc of docs)
    await payload.update({ collection: 'blog-posts', id: doc.id, data: { _status: 'draft' }, overrideAccess: true });
  if (docs.length > 0) log.info('retired blog posts set to draft', { slugs: docs.map((doc) => doc.slug) });
}

/**
 * Legal page drafts (ADR-0021). A page whose text was already edited in the admin
 * (version above the seed's, or approved) is left alone: the seed never overwrites a real text.
 */
async function seedLegalPages(payload: Payload) {
  for (const raw of legalPages) {
    const page = legalPageSchema.parse(raw);
    const { docs } = await payload.find({
      collection: 'legal-pages',
      where: { slug: { equals: page.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    // First load only: once a page exists, the admin owns it (an editor's draft is never
    // overwritten, even with an unchanged version — dba review).
    // Exception (Z7, ADR-0024): the untouched Z2 placeholder is replaced by the drafted text.
    if (docs[0] && !isUntouchedLegalPlaceholder(docs[0] as never)) {
      log.info('legal page already exists, seed skipped', { slug: page.slug });
      continue;
    }
    if (docs[0]) log.info('legal page placeholder replaced', { slug: page.slug });
    for (const locale of LOCALES) {
      await upsert(
        payload,
        'legal-pages',
        { slug: { equals: page.slug } },
        {
          slug: page.slug,
          kind: page.kind,
          order: page.order,
          title: pick(page.title, locale),
          version: page.version,
          effectiveDate: page.effectiveDate,
          reviewStatus: page.reviewStatus,
          body: pick(page.body, locale),
        },
        locale,
      );
    }
  }
}

async function seedCases(payload: Payload) {
  for (const raw of caseScenarios) {
    const item = caseScenarioSchema.parse(raw);
    for (const locale of LOCALES) {
      await upsert(
        payload,
        'cases',
        { slug: { equals: item.slug } },
        {
          slug: item.slug,
          kind: item.kind,
          door: item.door,
          order: item.order,
          isPublished: true,
          permissionConfirmed: item.permissionConfirmed,
          title: pick(item.title, locale),
          problem: pick(item.problem, locale),
          application: pick(item.application, locale),
          result: pick(item.result, locale),
        },
        locale,
      );
    }
  }
}

async function seedSettings(payload: Payload) {
  const flags = contentFlagsSchema.parse(contentFlags);
  const partner = flags.trust.turkakPartner;
  for (const locale of LOCALES) {
    await payload.updateGlobal({
      slug: 'site-settings',
      locale,
      overrideAccess: true,
      data: {
        name: siteConfig.name,
        legalName: siteConfig.legalName,
        activity: pick(siteConfig.activity, locale),
        activityShort: pick(siteConfig.activityShort, locale),
        taxOffice: siteConfig.company.taxOffice,
        taxNumber: siteConfig.company.taxNumber ?? null,
        domain: siteConfig.company.domain ?? null,
        slogan: pick(siteConfig.slogan, locale),
        sloganPlacements: siteConfig.sloganPlacements,
        heroSubtitle: pick(siteConfig.heroSubtitle, locale),
        disclaimer: pick(siteConfig.disclaimer, locale),
        description: pick(siteConfig.description, locale),
        phone: siteConfig.contact.phone,
        whatsapp: siteConfig.contact.whatsapp,
        email: siteConfig.contact.email ?? null,
        address: pick(siteConfig.contact.address, locale),
        workingHours: pick(siteConfig.contact.workingHours, locale),
        lat: siteConfig.location.lat ?? null,
        lng: siteConfig.location.lng ?? null,
        mapsQuery: siteConfig.location.mapsQuery,
        social: siteConfig.social,
        flags: {
          paymentBadges: flags.payments.badgesEnabled,
          installments: flags.payments.installmentsEnabled,
          accreditedPartner: partner
            ? {
                enabled: true,
                name: partner.name,
                accreditationNumber: partner.accreditationNumber,
                scope: pick(partner.scope, locale),
                verifiedAt: partner.verifiedAt,
                url: partner.url ?? null,
              }
            : { enabled: false },
        },
        faqs: (siteConfig.faqs ?? []).map((f) => ({
          question: pick(f.question, locale),
          answer: pick(f.answer, locale),
        })),
      } as never,
    });
  }
}

const payload = await getPayload({ config });
const postsToRetire = await findPostsToRetire(payload);
// Posts first: form info boxes link to them.
await seedPosts(payload);
const formIds = await seedForms(payload);
// After the forms, whose guide links have moved to the new articles by now.
await retirePosts(payload, postsToRetire);
await seedDoors(payload, formIds);
await seedSettings(payload);
await seedLegalPages(payload);
await seedCases(payload);
log.info('seed completed', {
  forms: Object.keys(formIds).length,
  doors: doors.length,
  posts: postsTr.length,
  legalPages: legalPages.length,
  cases: caseScenarios.length,
});
process.exit(0);
