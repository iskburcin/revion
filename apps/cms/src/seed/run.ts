/**
 * Seeds the CMS with the phase-1 content (doors, packages, forms, blog posts,
 * site settings) so the admin opens with real data. Idempotent: existing
 * records (matched by key/slug) are updated, not duplicated.
 *
 *   pnpm --filter @revion/cms seed
 */
import { getPayload, type Payload } from 'payload';
import { formDefinitionSchema, type DoorInput, type LocalizedString } from '@revion/schemas';
import config from '../payload.config';
import { createCmsLogger } from '../lib/logger';
import { planBlogCategories } from '../lib/category-backfill';
import { fromFormDefinition } from '../forms/to-form-definition';
import { saveBuilderDoc } from '../forms/persist';
// Phase-1 content (packages/content) seeds a fresh environment.
import {
  doors,
  commercialForm,
  engineeringForm,
  homeownersForm,
  mechanicalForm,
  postsEn,
  postsTr,
  projectsForm,
  siteConfig,
} from '@revion/content';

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
  for (const raw of [homeownersForm, mechanicalForm, projectsForm, engineeringForm, commercialForm]) {
    const definition = formDefinitionSchema.parse(raw);
    const { docs } = await payload.find({
      collection: 'form-definitions',
      where: { formKey: { equals: definition.id } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const existing = docs[0] as { id: string | number; lockedAt?: string | null } | undefined;
    if (existing?.lockedAt) {
      log.info('form locked, seed skipped', { formKey: definition.id });
      ids[definition.id] = existing.id;
      continue;
    }
    const builder = fromFormDefinition(definition, {
      blogIdBySlug: (slug) => postIdBySlug.get(slug),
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
          _status: 'published',
        },
        locale,
      );
    }
  }
}

async function seedSettings(payload: Payload) {
  for (const locale of LOCALES) {
    await payload.updateGlobal({
      slug: 'site-settings',
      locale,
      overrideAccess: true,
      data: {
        name: siteConfig.name,
        legalName: siteConfig.legalName,
        slogan: pick(siteConfig.slogan, locale),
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
        faqs: (siteConfig.faqs ?? []).map((f) => ({
          question: pick(f.question, locale),
          answer: pick(f.answer, locale),
        })),
      } as never,
    });
  }
}

const payload = await getPayload({ config });
// Posts first: form info boxes link to them.
await seedPosts(payload);
const formIds = await seedForms(payload);
await seedDoors(payload, formIds);
await seedSettings(payload);
log.info('seed completed', {
  forms: Object.keys(formIds).length,
  doors: doors.length,
  posts: postsTr.length,
});
process.exit(0);
