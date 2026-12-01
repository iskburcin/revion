'use client';

import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

/**
 * Perceived loudness after a reduction of `db` decibels.
 * Rule of thumb in psychoacoustics: −10 dB ≈ half as loud, so remaining = 2^(−dB/10).
 */
export function perceivedReductionPercent(db: number): number {
  return Math.round((1 - 2 ** (-db / 10)) * 100);
}

/** Educational slider (general acoustics, not a performance promise). */
export function DbExplainer() {
  const t = useTranslations('lobby.db');
  const [db, setDb] = useState(10);
  const id = useId();
  const pct = perceivedReductionPercent(db);
  const remaining = 100 - pct;

  return (
    <div className="grid items-center gap-8 rounded-3xl border border-border bg-surface p-6 shadow-card sm:p-8 lg:grid-cols-2">
      <div>
        <h2 className="font-display text-2xl leading-snug sm:text-3xl">{t('title')}</h2>
        <p className="mt-3 text-muted">{t('body')}</p>
        <p className="mt-4 text-xs text-muted">{t('note')}</p>
      </div>
      <div>
        <label htmlFor={id} className="flex items-baseline justify-between gap-4 text-sm font-semibold">
          <span>{t('label', { db })}</span>
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={30}
          step={1}
          value={db}
          onChange={(e) => setDb(Number(e.target.value))}
          className="mt-3 h-11 w-full cursor-pointer accent-(--accent)"
          aria-valuetext={t('perceived', { pct })}
        />
        <div className="mt-4 flex h-24 items-end gap-3" aria-hidden="true">
          <div className="flex h-full flex-1 flex-col justify-end rounded-xl bg-surface-2">
            <div className="h-full rounded-xl bg-muted/40" />
          </div>
          <div className="flex h-full flex-1 flex-col justify-end rounded-xl bg-surface-2">
            <div className="rounded-xl bg-accent transition-all duration-300" style={{ height: `${remaining}%` }} />
          </div>
        </div>
        <p role="status" className="mt-3 text-lg font-semibold">
          {t('perceived', { pct })}
        </p>
      </div>
    </div>
  );
}
