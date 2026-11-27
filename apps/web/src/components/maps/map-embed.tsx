'use client';

import { MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { buttonClasses } from '@/components/ui/button';
import { createAppLogger } from '@/lib/logger';
import { mapsEmbedUrl } from '@/lib/maps';

const log = createAppLogger('maps');

/**
 * Click-to-load Google Maps (KVKK): no request reaches Google until the
 * visitor explicitly asks for the map. The iframe is sandboxed.
 */
export function MapEmbed({ query, locale }: { query: string; locale: string }) {
  const t = useTranslations('contact.map');
  const [loaded, setLoaded] = useState(false);

  if (loaded) {
    return (
      <iframe
        title={t('iframeTitle')}
        src={mapsEmbedUrl(query, locale)}
        className="h-80 w-full rounded-2xl border border-border"
        loading="lazy"
        referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        allowFullScreen
      />
    );
  }

  return (
    <div className="flex h-80 w-full flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-surface-2 p-6 text-center">
      <MapPin className="h-10 w-10 text-accent" aria-hidden="true" />
      <p className="max-w-sm text-sm text-muted">{t('notice')}</p>
      <button
        type="button"
        className={buttonClasses('secondary')}
        onClick={() => {
          setLoaded(true);
          log.info('map loaded by user');
        }}
      >
        {t('load')}
      </button>
    </div>
  );
}
