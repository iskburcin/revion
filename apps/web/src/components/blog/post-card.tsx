import type { BlogPost } from '@zarf/schemas';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { articlePath } from '@/lib/paths';

/** Knowledge-centre article card (door pages, related articles). */
export async function PostCard({ post }: { post: BlogPost }) {
  const t = await getTranslations({ locale: post.locale, namespace: 'knowledge' });
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-border bg-surface p-6 transition hover:border-accent">
      <p className="text-xs font-semibold tracking-wide text-accent uppercase">{post.category}</p>
      <h3 className="mt-2 font-display text-xl leading-snug">
        <Link href={articlePath(post.slug)} className="after:absolute after:inset-0 after:rounded-2xl">
          <span className="relative">{post.title}</span>
        </Link>
      </h3>
      <p className="mt-2 flex-1 text-sm text-muted">{post.excerpt}</p>
      <p className="mt-4 flex items-center justify-between text-xs text-muted">
        <time dateTime={post.publishedAt}>
          {new Intl.DateTimeFormat(post.locale, { dateStyle: 'medium' }).format(new Date(post.publishedAt))}
        </time>
        <span className="inline-flex items-center gap-1">
          {t('readingTime', { minutes: post.readingMinutes })}
          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </p>
    </article>
  );
}
