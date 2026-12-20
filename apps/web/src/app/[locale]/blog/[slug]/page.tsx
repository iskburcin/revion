import { LOCALES, localize, type Locale } from '@zarf/schemas';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PostCard } from '@/components/blog/post-card';
import { JsonLd } from '@/components/seo/json-ld';
import { ShareButtons } from '@/components/social/share-buttons';
import { buttonClasses } from '@/components/ui/button';
import { Container } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { getContent } from '@/lib/content/static-repository';
import { glossaryLinking } from '@/lib/knowledge/terms';
import { Markdown } from '@/lib/markdown';
import { absoluteUrl } from '@/lib/paths';
import { articleJsonLd, pageMetadata } from '@/lib/seo';
import { doorTheme } from '@/lib/door-theme';

type Params = Promise<{ locale: Locale; slug: string }>;

export function generateStaticParams() {
  const content = getContent();
  return LOCALES.flatMap((locale) => content.listPosts(locale).map((post) => ({ locale, slug: post.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = getContent().getPost(locale, slug);
  if (!post) return {};
  return pageMetadata({ locale, path: `/blog/${slug}`, title: post.title, description: post.excerpt, type: 'article' });
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const content = getContent();
  const post = content.getPost(locale, slug);
  if (!post) notFound();
  const t = await getTranslations('blog');
  const doorT = await getTranslations('door');
  const primaryDoor = content.getDoor(post.doors[0]!);
  const related = content.relatedPosts(post);

  return (
    <article {...doorTheme(primaryDoor.id)}>
      <JsonLd data={articleJsonLd(post)} />
      <Container className="max-w-3xl py-12 sm:py-16">
        <Link href="/blog" className="mb-8 inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('back')}
        </Link>
        <p className="text-xs font-semibold tracking-wide text-(--door) uppercase">{post.category}</p>
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">{post.title}</h1>
        <p className="mt-4 text-lg text-muted">{post.excerpt}</p>
        <p className="mt-4 text-sm text-muted">
          {post.author} · <time dateTime={post.publishedAt}>{new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date(post.publishedAt))}</time> · {t('readingTime', { minutes: post.readingMinutes })}
        </p>
        <hr className="my-8 border-border" />
        <Markdown source={post.body} glossary={glossaryLinking(locale)} locale={locale} />
        <hr className="my-8 border-border" />
        <ShareButtons url={absoluteUrl(`/${locale}/blog/${post.slug}/`)} title={post.title} />

        <aside className="mt-10 rounded-2xl border border-border bg-surface p-6">
          <p className="text-sm text-muted">{t('forDoor', { door: localize(primaryDoor.label, locale) })}</p>
          <p className="mt-1 font-display text-xl">{doorT('ctaTitle')}</p>
          <Link href={`/${primaryDoor.slug}/kesif`} className={buttonClasses('door', 'md', 'mt-4')}>
            {doorT('ctaButton')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </aside>
      </Container>

      {related.length > 0 && (
        <Container className="pb-10">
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
    </article>
  );
}
