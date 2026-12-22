import { localize, type Locale } from '@zarf/schemas';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AssessmentCta } from '@/components/knowledge/assessment-cta';
import { JsonLd } from '@/components/seo/json-ld';
import { Container } from '@/components/ui/layout';
import { Link } from '@/i18n/navigation';
import { getContent } from '@/lib/content/static-repository';
import { getKnowledge } from '@/lib/knowledge/repository';
import { articlePath } from '@/lib/paths';
import { faqJsonLd, pageMetadata } from '@/lib/seo';
import { ROUTES } from '@/lib/site-links';

type Params = Promise<{ locale: Locale }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'faqPage' });
  return pageMetadata({ locale, path: ROUTES.faq, title: t('title'), description: t('metaDescription') });
}

/**
 * FAQ (ZARF brief §6.8, ADR-0026): 12 questions with open answers (no accordion), each with
 * a permanent `#slug`. The only page with FAQPage data for these questions.
 */
export default async function FaqPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('faqPage');
  const knowledge = getKnowledge();
  const content = getContent();

  return (
    <Container className="py-10 sm:py-16">
      <JsonLd data={faqJsonLd(knowledge.listFaqs(), locale)} />
      <h1 className="max-w-4xl font-display text-4xl leading-[1.1] break-words sm:text-5xl">{t('title')}</h1>
      <p className="mt-5 max-w-2xl text-base text-muted sm:text-lg">{t('subtitle')}</p>

      {knowledge.listFaqGroups().map((group) => (
        <section key={group.id} aria-labelledby={`faq-${group.id}`} className="mt-12 grid gap-4 border-t-2 border-ink pt-5 sm:mt-16 lg:grid-cols-12 lg:gap-10">
          <h2 id={`faq-${group.id}`} className="text-xl leading-snug font-semibold break-words lg:col-span-3">
            {localize(group.label, locale)}
          </h2>
          <div className="min-w-0 lg:col-span-9">
            {group.items.map((faq) => {
              const article = faq.article ? content.getPost(locale, faq.article) : undefined;
              return (
                <section key={faq.slug} id={faq.slug} aria-labelledby={`${faq.slug}-q`} className="scroll-mt-24 border-b border-border py-6 first:pt-0 last:border-b-0">
                  <h3 id={`${faq.slug}-q`} className="font-display text-xl leading-snug break-words sm:text-2xl">
                    {localize(faq.question, locale)}
                  </h3>
                  <p className="mt-3 max-w-3xl text-base leading-relaxed">{localize(faq.answer, locale)}</p>
                  {article && (
                    <Link href={articlePath(article.slug)} className="mt-2 inline-flex min-h-11 items-center gap-2 text-base font-medium break-words text-accent hover:underline">
                      {article.title}
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                  )}
                </section>
              );
            })}
          </div>
        </section>
      ))}

      <AssessmentCta />
    </Container>
  );
}
