import { fullAnswer, localize, type Locale } from '@revion/schemas';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { KnowledgeCenter, type KnowledgeItemView } from '@/components/knowledge/knowledge-center';
import { JsonLd } from '@/components/seo/json-ld';
import { buttonClasses } from '@/components/ui/button';
import { Container } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { getKnowledge } from '@/lib/knowledge/repository';
import { faqJsonLd, pageMetadata } from '@/lib/seo';

type Params = Promise<{ locale: Locale }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'knowledge' });
  return pageMetadata({ locale, path: '/bilgi-merkezi', title: t('metaTitle'), description: t('subtitle') });
}

/** Bilgi Merkezi (brief v3 §7, ADR-0015). Static: all answers are in the HTML; search runs in the browser. */
export default async function KnowledgePage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('knowledge');
  const knowledge = getKnowledge();
  const questions = knowledge.listQuestions();
  const formatDate = (iso: string) => new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date(`${iso}T00:00:00Z`));
  const lastUpdated = knowledge.lastUpdated();

  const items: KnowledgeItemView[] = questions.map((q) => ({
    slug: q.slug,
    category: q.category,
    question: localize(q.question, locale),
    shortAnswer: localize(q.shortAnswer, locale),
    ...(q.details ? { details: localize(q.details, locale) } : {}),
    updatedAt: q.updatedAt,
    updatedLabel: formatDate(q.updatedAt),
    related: q.related.map((slug) => ({ slug, question: localize(knowledge.getQuestion(slug)!.question, locale) })),
  }));
  const categories = knowledge.listCategories().map((c) => ({ id: c.id, label: localize(c.label, locale) }));

  return (
    <Container className="max-w-4xl py-10 sm:py-14">
      <JsonLd data={faqJsonLd(questions.map((q) => ({ question: q.question, answer: fullAnswer(q) })), locale)} />
      <h1 className="font-display text-3xl leading-tight break-words sm:text-5xl">{t('title')}</h1>
      <p className="mt-3 max-w-2xl text-muted sm:text-lg">{t('subtitle')}</p>
      <p className="mt-2 text-sm text-muted">
        {t('updatedShort')} <time dateTime={lastUpdated}>{formatDate(lastUpdated)}</time>
      </p>

      <div className="mt-8">
        <KnowledgeCenter items={items} categories={categories} />
      </div>

      <aside className="mt-6 rounded-3xl border border-border bg-surface p-6 sm:p-8">
        <h2 className="font-display text-2xl">{t('bottomTitle')}</h2>
        <p className="mt-2 text-muted">{t('bottomBody')}</p>
        <Link href="/on-analiz" className={buttonClasses('primary', 'md', 'mt-4')}>
          {t('bottomButton')}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </aside>
    </Container>
  );
}
