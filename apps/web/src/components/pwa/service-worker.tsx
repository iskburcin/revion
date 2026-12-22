'use client';

import { RefreshCw, WifiOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { createAppLogger } from '@/lib/logger';
import { sweepLocalData } from '@/lib/offline/db';
import { deleteLegacyDatabase } from '@/lib/offline/legacy-cleanup';
import { DRAFT_TTL_DAYS } from '@/lib/offline/persistence-policy';
import { asset, BASE_PATH } from '@/lib/paths';

const log = createAppLogger('pwa');

function subscribeOnline(callback: () => void) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

export function useOnlineStatus(): boolean {
  return useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
}

/**
 * Registers /sw.js (production only), shows an offline banner and an
 * "update available" prompt. A new worker only takes over after the user
 * accepts (SKIP_WAITING message), so open forms are never swapped mid-edit.
 */
export function ServiceWorkerManager() {
  const t = useTranslations('pwa');
  const online = useOnlineStatus();
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);

  // Pre-rebrand data (ADR-0019): remove the legacy `revion` IndexedDB on every page, not only form pages.
  useEffect(() => {
    if (typeof indexedDB !== 'undefined') void deleteLegacyDatabase(indexedDB);
    // The 30-day promise holds on every page, not only when a form is opened again.
    void sweepLocalData(new Date(), DRAFT_TTL_DAYS);
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    // The first worker takes over an uncontrolled page (clients.claim): nothing to reload then.
    let controlled = Boolean(navigator.serviceWorker.controller);
    let reloading = false;
    const onControllerChange = () => {
      if (!controlled) {
        controlled = true;
        return;
      }
      if (reloading) return;
      reloading = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    navigator.serviceWorker
      .register(asset('/sw.js'), { scope: `${BASE_PATH}/` })
      .then((registration) => {
        log.info('service worker registered');
        if (registration.waiting && navigator.serviceWorker.controller) setWaiting(registration.waiting);
        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          installing?.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              log.info('service worker update ready');
              setWaiting(installing);
            }
          });
        });
      })
      .catch((err) => log.error('service worker registration failed', { err }));

    return () => navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
  }, []);

  useEffect(() => {
    log.info(online ? 'online' : 'offline');
  }, [online]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 flex flex-col items-center gap-2 px-4 lg:bottom-6">
      {!online && (
        <p className="pointer-events-auto flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm text-bg shadow-card">
          <WifiOff className="h-4 w-4" aria-hidden="true" />
          {t('offline')}
        </p>
      )}
      {waiting && (
        <div role="status" className="pointer-events-auto flex items-center gap-3 rounded-full border border-border bg-surface px-4 py-2 text-sm shadow-card">
          {t('update')}
          <button
            type="button"
            className="inline-flex items-center gap-1 font-semibold text-accent"
            onClick={() => waiting.postMessage({ type: 'SKIP_WAITING' })}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {t('reload')}
          </button>
        </div>
      )}
    </div>
  );
}
