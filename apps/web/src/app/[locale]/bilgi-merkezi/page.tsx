import { localize, type BlogPost, type Locale } from '@zarf/schemas';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AssessmentCta } from '@/components/knowledge/assessment-cta';
import { LegacyAnchors } from '@/components/knowledge/legacy-anchors';
import { Container } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { getContent } from '@/lib/content/static-repository';
import { getKnowledge } from '@/lib/knowledge/repository';
import { articlePath, knowledgeHref } from '@/lib/paths';
import { pageMetadata } from '@/lib/seo';
import { ROUTES } from '@/lib/site-links';

type Params = Promise<{ locale: Locale }>;

/** Questions shown beside the link to the FAQ page. */
const FAQ_PREVIEW = 4;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'knowledge' });
  return pageMetadata({ locale, path: ROUTES.knowledge, title: t('metaTitle'), description: t('metaDescription') });
}

/** Articles by category, in content order (the first article of a group sets its position). */
function groupByCategory(posts: readonly BlogPost[]): [string, BlogPost[]][] {
  const groups = new Map<string, BlogPost[]>();
  for (const post of posts) groups.set(post.category, [...(groups.get(post.category) ?? []), post]);
  return [...groups];
}

/** Permanent anchors of the first knowledge centre (no-JS fallback for old links). */
function OldAnchors({ slugs }: { slugs: readonly string[] }) {
  return slugs.map((slug) => <span key={slug} id={slug} aria-hidden="true" className="scroll-mt-24" />);
}

/** Bilgi Merkezi: a short, curated list of articles, not an encyclopedia (ZARF brief §6.7, ADR-0026). */
export default async function KnowledgePage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('knowledge');
  const topics = getKnowledge().listTopics();
  const groups = groupByCategory(getContent().listPosts(locale));

  return (
    <Container className="py-10 sm:py-16">
      <LegacyAnchors targets={Object.fromEntries(topics.map(({ slug }) => [slug, knowledgeHref(slug)]))} />
      <h1 className="max-w-4xl font-display text-4xl leading-[1.1] break-words sm:text-5xl">{t('title')}</h1>
      <p className="mt-5 max-w-2xl text-base text-muted sm:text-lg">{t('subtitle')}</p>

      {groups.map(([category, posts], g) => (
        <section key={category} aria-labelledby={`group-${g}`} className="mt-12 grid gap-4 border-t-2 border-ink pt-5 sm:mt-16 lg:grid-cols-12 lg:gap-10">
          <h2 id={`group-${g}`} className="text-xl leading-snug font-semibold break-words lg:col-span-3">
            {category}
          </h2>
          <ul className="min-w-0 lg:col-span-9">
            {posts.map((post) => (
              <li key={post.slug} className="group relative border-b border-border py-6 first:pt-0 last:border-b-0">
                <OldAnchors slugs={topics.filter((topic) => topic.article === post.slug).map((topic) => topic.slug)} />
                <h3 className="font-display text-xl leading-snug break-words sm:text-2xl">
                  <Link href={articlePath(post.slug)} className="after:absolute after:inset-0 group-hover:text-accent">
                    {post.title}
                  </Link>
                </h3>
                <p className="mt-2 max-w-3xl text-base text-muted">{post.excerpt}</p>
                <p className="mt-3 text-sm text-muted">{t('readingTime', { minutes: post.readingMinutes })}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section aria-labelledby="faq-link-title" className="mt-12 grid gap-4 border-t-2 border-ink pt-5 sm:mt-16 lg:grid-cols-12 lg:gap-10">
        <h2 id="faq-link-title" className="text-xl leading-snug font-semibold break-words lg:col-span-3">
          {t('faqTitle')}
        </h2>
        <div className="min-w-0 lg:col-span-9">
          <OldAnchors slugs={topics.filter((topic) => topic.faq).map((topic) => topic.slug)} />
          <ul>
            {getKnowledge()
              .listFaqs()
              .slice(0, FAQ_PREVIEW)
              .map((faq) => (
                <li key={faq.slug} className="border-b border-border first:-mt-3">
                  <Link href={knowledgeHref(faq.slug)} className="flex min-h-11 items-center py-3 break-words hover:text-accent">
                    {localize(faq.question, locale)}
                  </Link>
                </li>
              ))}
          </ul>
          <Link href={`${ROUTES.faq}/`} className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium text-accent hover:underline">
            {t('faqAll')}
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <AssessmentCta />
    </Container>
  );
}
