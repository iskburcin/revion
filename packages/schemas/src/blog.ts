import { z } from 'zod';
import { doorIdSchema } from './door';
import { localeSchema } from './i18n';
import { BLOG_TEMPLATES, categoryRefSchema } from './content-model';

export const blogPostSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  locale: localeSchema,
  title: z.string().min(1),
  excerpt: z.string().min(1).max(300),
  /** Markdown body (rendered with a safe, HTML-free renderer). */
  body: z.string().min(1),
  doors: z.array(doorIdSchema).min(1),
  /** Display category (legacy free text; phase 2 derives it from `categories[0]`). */
  category: z.string().min(1),
  categories: z.array(categoryRefSchema).default([]),
  template: z.enum(BLOG_TEMPLATES).default('standard'),
  tags: z.array(z.string()).default([]),
  author: z.string().default('Revion Mühendislik'),
  publishedAt: z.iso.date(),
  readingMinutes: z.number().int().positive(),
  cover: z.object({ src: z.string(), alt: z.string() }).optional(),
});
export type BlogPost = z.infer<typeof blogPostSchema>;
