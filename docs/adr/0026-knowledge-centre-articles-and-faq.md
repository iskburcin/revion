# ADR-0026: Knowledge centre as curated articles, one FAQ page, blog merged (module Z6)

- **Status:** accepted
- **Date:** 2026-12-22
- **Supersedes:** the page, search and question data of ADR-0015. Its "?" glossary stays.
- **Sources:** brand doc [`docs/brand/zarf-akustik.md`](../brand/zarf-akustik.md) §3, §5.8, §7; ZARF brief §6.7, §6.8 (owner's private folder)
- **Reviewed by:** ux-content, frontend and security agents

## Context
ADR-0015 built a searchable accordion with 35 short answers on one page, and the blog held five more posts. The ZARF brief asks for a curated knowledge centre, "not an encyclopedia": ten articles, each at its own crawlable URL, with content that is not hidden in dialogs, plus a separate FAQ with 12 questions. Three things must survive: old `/blog/…` URLs, old `/bilgi-merkezi/#question` links, and the "?" popovers used by the door pages, the articles and the form.

## Decision
1. **Articles.** `/bilgi-merkezi/<slug>/`, ten of them, in Turkish and English with the same slugs.
   - Data: one file per article in `packages/content/src/knowledge/articles/`, both languages side by side. `toPosts()` turns them into `BlogPost`s, so the CMS collection `blog-posts` keeps its shape and **there is no migration**. `BlogPost` gains an optional `seo {title, description}`, which the CMS already had.
   - Page: one H1, a table of contents, H2/H3 sections, Article JSON-LD, its own title and description, links to the service page. Four articles reuse a home page comparison drawing.
2. **Section anchors.** `## Heading {#anchor}` in Markdown gives a heading a permanent id (lowercase ASCII and hyphens only). Both languages use the same anchors, so a language switch keeps the position.
3. **Topics.** `knowledge/topics.ts` maps each of the 35 old question slugs to an article section **or** an FAQ entry. `knowledgeHref(slug)` reads it, so the glossary, door pages and form kept their code. The build fails if a target section or entry is missing in either language (`knowledgeIntegrityIssues`).
4. **Old anchors.** On `/bilgi-merkezi/`, a small client island (`LegacyAnchors`) opens the new place for a known old hash. The hash only selects from a map made at build time. Without JavaScript, a hidden anchor beside the right article is the fallback.
5. **FAQ.** `/sss/` shows the 12 questions of brief §6.8 as open text in three groups. It is the **only** page with FAQPage data for them: `FaqList` leaves out questions that are answered there. The home page teaser and the CMS site settings read the same data (`generalFaqs`).
6. **Blog.** `/blog/` and the five post URLs are static redirect pages (meta refresh, canonical, noindex; the ADR-0021 pattern), built from `legacyPostSlugs`. `StaticRedirect` is a generic version of the door redirect.
7. **CMS seed.** Seeds the ten articles with their SEO fields, moves form guide links to the new articles, and sets retired posts back to draft (nothing is deleted).
8. **Markdown.** Pipe tables, rules and code come from Z7 (ADR-0024), copied unchanged so the branches merge cleanly.

## Consequences
- Removed: search, category filter, accordion, related questions and per-question dates. Ten articles do not need a search box.
- The checksum test on the brief v3 §7.3 text is gone, because those answers were rewritten into articles. The door FAQs still carry their original text.
- `ROUTES.blog` points to `/sss` because the footer (owned by Z7) uses that key for its second reading link. Rename the key when the footer is next edited.
- The form guide still links to `/blog/darbe-sesi-…/`, which redirects. Point it at the article when the form is next edited.
- Technical statements in the articles need the owner's review before launch (list in the module's changelog).
