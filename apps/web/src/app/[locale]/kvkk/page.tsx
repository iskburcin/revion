import type { Locale } from '@zarf/schemas';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { LocalDataControls } from '@/components/privacy/local-data-controls';
import { Container } from '@/components/ui/layout';
import { Markdown } from '@/lib/markdown';
import { pageMetadata } from '@/lib/seo';

type Params = Promise<{ locale: Locale }>;

/**
 * TODO(lawyer): final KVKK texts must be prepared by a lawyer/KVKK consultant.
 * This draft states the technical facts of phase 1 accurately.
 */
const NOTICE: Record<Locale, string> = {
  tr: `## Veri sorumlusu

ZARF Akustik (ticari ünvan ve iletişim bilgileri: TODO). Bu metin taslaktır ve hukuki inceleme sonrası güncellenecektir.

## Hangi verileri işliyoruz?

Ön analiz formunda paylaştığınız ad-soyad, telefon, e-posta, il/ilçe bilgileri; sorun tanımınız; eklediğiniz fotoğraf, video, ses ve belge dosyaları.

## Amaç ve hukuki sebep

Talebinizi değerlendirmek, sizinle iletişime geçmek ve keşif/teklif sürecini yürütmek (KVKK m.5/2-c: sözleşmenin kurulması). Ticari ileti göndermek için ayrıca açık rızanız alınır.

## Saklama yeri ve süresi

Verilerinizin saklanacağı yer, form altyapısı devreye alındığında bu bölümde açıkça belirtilecektir. Bilgileriniz yalnızca talebinizi yanıtlamak için kullanılır ve üçüncü kişilerle paylaşılmaz. Sonuçlanmayan talepler 6 ay, sözleşmeye dönüşen talepler yasal süreler boyunca saklanır (süreler TODO: hukuki onay).

## Önizleme sürümü hakkında

Bu site şu an önizleme aşamasındadır: formlar henüz sunucuya veri **göndermez**. Barındırma hizmeti (GitHub Pages) teknik olarak IP adresinizi işleyebilir.

## Haklarınız

KVKK m.11 kapsamındaki haklarınız için iletişim sayfasındaki kanallardan bize ulaşabilirsiniz.`,
  en: `## Data controller

ZARF Akustik (legal name and contact details: TODO). This is a draft pending legal review.

## What we process

Name, phone, e-mail and city you enter in the assessment form; your problem description; photos, videos, audio and documents you attach.

## Purpose and legal basis

To assess your request, contact you and run the survey/quotation process. Marketing messages require separate explicit consent.

## Where and how long

Where your data is stored will be stated here once the form infrastructure goes live. Your details are used only to respond to your request and are not shared with third parties. Unsuccessful requests are kept for 6 months (periods TODO: legal approval).

## About this preview

This site is a preview: forms do **not** send data to a server yet. The hosting provider (GitHub Pages) may technically process your IP address.

## Your rights

Use the channels on our contact page to exercise your rights under the Turkish data protection law (KVKK art. 11).`,
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'privacy' });
  return pageMetadata({ locale, path: '/kvkk', title: t('title'), description: t('draftBody') });
}

export default async function PrivacyPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('privacy');
  return (
    <Container className="max-w-3xl py-14 sm:py-20">
      <h1 className="mb-8 font-display text-4xl">{t('title')}</h1>
      <Markdown source={NOTICE[locale]} />
      <div className="mt-10">
        <LocalDataControls />
      </div>
    </Container>
  );
}
