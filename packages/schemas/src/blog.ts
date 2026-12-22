import { z } from 'zod';
import { doorIdSchema } from './door';
import { localeSchema } from './i18n';
import { BLOG_TEMPLATES, categoryRefSchema } from './content-model';

/** Knowledge-centre article (`/bilgi-merkezi/<slug>/`, ADR-0026); the CMS collection is `blog-posts`. */
export const blogPostSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  locale: localeSchema,
  title: z.string().min(1),
  excerpt: z.string().min(1).max(300),
  /** Markdown body (rendered with a safe, HTML-free renderer). */
  body: z.string().min(1),
  /** Search result title and description (same limits as the CMS `seo` group); fall back to title/excerpt. */
  seo: z.object({ title: z.string().min(1).max(70).optional(), description: z.string().min(1).max(160).optional() }).default({}),
  doors: z.array(doorIdSchema).min(1),
  /** Display category (legacy free text; phase 2 derives it from `categories[0]`). */
  category: z.string().min(1),
  categories: z.array(categoryRefSchema).default([]),
  template: z.enum(BLOG_TEMPLATES).default('standard'),
  tags: z.array(z.string()).default([]),
  author: z.string().default('ZARF Akustik'),
  publishedAt: z.iso.date(),
  readingMinutes: z.number().int().positive(),
  cover: z.object({ src: z.string(), alt: z.string() }).optional(),
});
export type BlogPost = z.infer<typeof blogPostSchema>;
