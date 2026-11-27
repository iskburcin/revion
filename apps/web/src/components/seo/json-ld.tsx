import { serializeJsonLd } from '@/lib/seo';

/** The only place allowed to use dangerouslySetInnerHTML (input is escaped). */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
