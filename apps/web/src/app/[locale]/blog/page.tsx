import { localize, type DoorId, type Locale } from '@zarf/schemas';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PostCard } from '@/components/blog/post-card';
import { Container } from '@/components/ui/layout';
import { getContent } from '@/lib/content/static-repository';
import { pageMetadata } from '@/lib/seo';
import { doorTheme } from '@/lib/door-theme';

type Params = Promise<{ locale: Locale }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'blog' });
  return pageMetadata({ locale, path: '/blog', title: t('title'), description: t('subtitle') });
}

/** Posts grouped by door so each audience finds its own guides quickly. */
export default async function BlogIndex({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('blog');
  const content = getContent();
  const doors = content.listDoors();

  return (
    <Container className="py-14 sm:py-20">
      <h1 className="font-display text-4xl sm:text-5xl">{t('title')}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">{t('subtitle')}</p>

      {doors.map((door) => {
        const posts = content.listPosts(locale, { door: door.id as DoorId });
        if (posts.length === 0) return null;
        return (
          <section key={door.id} {...doorTheme(door.id)} className="mt-14" aria-labelledby={`blog-${door.id}`}>
            <h2 id={`blog-${door.id}`} className="mb-5 flex items-center gap-3 text-sm font-semibold tracking-wide uppercase">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-(--door)" />
              {localize(door.label, locale)}
            </h2>
            <ul className="grid gap-5 md:grid-cols-3">
              {posts.map((post) => (
                <li key={post.slug} className="relative">
                  <PostCard post={post} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </Container>
  );
}
