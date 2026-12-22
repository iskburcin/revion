import { LOCALES, localize, type Locale } from '@zarf/schemas';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PostCard } from '@/components/blog/post-card';
import { ArticleFigure } from '@/components/knowledge/article-figure';
import { BreadcrumbData } from '@/components/seo/breadcrumbs';
import { JsonLd } from '@/components/seo/json-ld';
import { ShareButtons } from '@/components/social/share-buttons';
import { buttonClasses } from '@/components/ui/button';
import { Container } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { getContent } from '@/lib/content/static-repository';
import { articleHrefResolver } from '@/lib/knowledge/article-links';
import { glossaryLinking } from '@/lib/knowledge/terms';
import { Markdown, parseBlocks } from '@/lib/markdown';
import { absoluteUrl, articlePath } from '@/lib/paths';
import { articleJsonLd, pageMetadata } from '@/lib/seo';
import { ROUTES } from '@/lib/site-links';

type Params = Promise<{ locale: Locale; slug: string }>;

export function generateStaticParams() {
  const content = getContent();
  return LOCALES.flatMap((locale) => content.listPosts(locale).map((post) => ({ locale, slug: post.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = getContent().getPost(locale, slug);
  if (!post) return {};
  return pageMetadata({
    locale,
    path: `${ROUTES.knowledge}/${slug}`,
    title: post.seo.title ?? post.title,
    description: post.seo.description ?? post.excerpt,
    type: 'article',
  });
}

/**
 * Knowledge-centre article (ZARF brief §6.7, ADR-0026): all text is in the page, nothing in a dialog.
 * Page ids start with `_`, which a `{#anchor}` cannot contain, so they never collide.
 */
export default async function ArticlePage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const content = getContent();
  const post = content.getPost(locale, slug);
  if (!post) notFound();
  const t = await getTranslations('knowledge');
  const nav = await getTranslations('nav');
  const service = content.getDoor(post.doors[0]!);
  const related = content.relatedPosts(post);
  const sections = parseBlocks(post.body).flatMap((block) => (block.type === 'h2' && block.id ? [{ id: block.id, text: block.text }] : []));
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(post.publishedAt));

  return (
    <>
      <article>
        <JsonLd data={articleJsonLd(post)} />
        <BreadcrumbData
          locale={locale}
          trail={[
            { name: nav('knowledge'), path: `${ROUTES.knowledge}/` },
            { name: post.title, path: articlePath(post.slug) },
          ]}
        />
        <Container className="py-8 sm:py-14">
          <Link href={`${ROUTES.knowledge}/`} className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('back')}
          </Link>
          <header className="mt-4 max-w-4xl">
            <p className="text-sm font-semibold text-accent">{post.category}</p>
            <h1 className="mt-3 font-display text-3xl leading-tight break-words sm:text-5xl">{post.title}</h1>
            <p className="mt-5 text-lg text-muted">{post.excerpt}</p>
            <p className="mt-4 text-sm text-muted">
              {post.author} · <time dateTime={post.publishedAt}>{date}</time> · {t('readingTime', { minutes: post.readingMinutes })}
            </p>
          </header>

          <div className="mt-8 grid gap-8 border-t-2 border-ink pt-6 lg:grid-cols-12 lg:gap-10">
            <nav aria-labelledby="_toc" className="min-w-0 lg:order-2 lg:col-span-4 lg:col-start-9">
              <div className="lg:sticky lg:top-24">
                <h2 id="_toc" className="text-sm font-semibold">
                  {t('contents')}
                </h2>
                <ol className="mt-2 border-l border-border">
                  {sections.map((section) => (
                    <li key={section.id}>
                      <a href={`#${section.id}`} className="flex min-h-11 items-center py-1.5 pl-4 text-sm break-words text-muted hover:text-accent">
                        {section.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </nav>

            <div className="min-w-0 max-w-3xl lg:order-1 lg:col-span-8 lg:row-start-1">
              <ArticleFigure slug={post.slug} />
              <Markdown source={post.body} glossary={glossaryLinking(locale)} locale={locale} resolveHref={articleHrefResolver(locale)} />

              <aside aria-labelledby="_service" className="mt-10 border-t-4 border-accent pt-6">
                <h2 id="_service" className="font-display text-2xl leading-tight break-words">
                  {t('serviceTitle')}
                </h2>
                <p className="mt-3 text-base text-muted">{t('generalNote')}</p>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
                  <Link href={`/${service.slug}/kesif/`} className={buttonClasses('primary', 'lg', 'h-auto min-h-13 py-3 text-center')}>
                    {t('askButton')}
                    <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                  </Link>
                  <Link href={`/${service.slug}/`} className="inline-flex min-h-11 items-center gap-2 font-medium break-words text-accent hover:underline">
                    {t('serviceLink', { service: localize(service.label, locale) })}
                  </Link>
                </div>
              </aside>

              <div className="mt-10 border-t border-border pt-6">
                <ShareButtons url={absoluteUrl(`/${locale}${articlePath(post.slug)}`)} title={post.title} />
              </div>
            </div>
          </div>
        </Container>
      </article>

      {related.length > 0 && (
        <Container className="pb-14">
          <h2 className="mb-5 font-display text-2xl">{t('related')}</h2>
          <ul className="grid gap-5 md:grid-cols-3">
            {related.map((item) => (
              <li key={item.slug} className="relative">
                <PostCard post={item} />
              </li>
            ))}
          </ul>
        </Container>
      )}
    </>
  );
}
