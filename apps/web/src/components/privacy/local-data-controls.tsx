'use client';

import { Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { createAppLogger } from '@/lib/logger';
import { clearAllLocalData, isIndexedDbAvailable } from '@/lib/offline/db';
import { readOptOut, writeOptOut } from '@/lib/offline/persistence-policy';

const log = createAppLogger('privacy');
const noopSubscribe = () => () => {};

/** "Verilerimi sil" + opt-out of draft saving on this device (KVKK). */
export function LocalDataControls() {
  const t = useTranslations('privacy');
  const initialOptOut = useSyncExternalStore(noopSubscribe, () => readOptOut(window.localStorage), () => false);
  const [optOut, setOptOut] = useState<boolean | null>(null);
  const [cleared, setCleared] = useState(false);
  const checked = optOut ?? initialOptOut;

  const clear = async () => {
    try {
      if (isIndexedDbAvailable()) await clearAllLocalData();
      setCleared(true);
    } catch (err) {
      log.error('clear failed', { err });
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <h2 className="font-display text-2xl">{t('draftTitle')}</h2>
      <p className="mt-2 text-muted">{t('draftBody')}</p>
      <label className="mt-5 flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          className="h-4 w-4 accent-(--accent)"
          checked={checked}
          onChange={(event) => {
            setOptOut(event.target.checked);
            writeOptOut(window.localStorage, event.target.checked);
            // Opting out also removes anything already stored.
            if (event.target.checked) void clear();
          }}
        />
        {t('optOut')}
      </label>
      <Button variant="secondary" className="mt-5" onClick={clear}>
        <Trash2 className="h-4 w-4" aria-hidden="true" />
        {t('clear')}
      </Button>
      <p role="status" className="mt-3 text-sm text-success">
        {cleared ? t('cleared') : ''}
      </p>
    </div>
  );
}
