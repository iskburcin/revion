'use client';

import { useDocumentInfo } from '@payloadcms/ui';
import { useEffect, useState } from 'react';

type Issue = { path: string; message: string };
type Status = {
  isActive?: boolean;
  lockedAt?: string | null;
  compileErrors?: Issue[] | null;
  definition?: { steps?: { fields?: unknown[] }[] } | null;
};

/** Human path: "steps.0.fields.2.label" → "Adım 1 › Soru 3 › label". */
const humanPath = (path: string) =>
  path
    .replace(/steps\.(\d+)/, (_m, n) => `Adım ${Number(n) + 1}`)
    .replace(/\.fields\.(\d+)/, (_m, n) => ` › Soru ${Number(n) + 1}`)
    .replace(/\.options\.(\d+)/, (_m, n) => ` › Seçenek ${Number(n) + 1}`)
    .replace(/\.(\w+)$/, ' › $1');

/** Banner on top of the form builder: compile state, lock state, what is missing. */
export function CompileStatus() {
  const { id, lastUpdateTime } = useDocumentInfo();
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    fetch(
      `/api/form-definitions/${id}?depth=0&select[isActive]=true&select[lockedAt]=true&select[compileErrors]=true&select[definition]=true`,
      { credentials: 'include' },
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((json: Status | null) => !cancelled && setStatus(json))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [id, lastUpdateTime]);

  if (!id) {
    return (
      <p className="rv-alert">
        Yeni form: önce form anahtarını, kapıyı ve sürümü girin, kaydedin; ardından adımları ve
        soruları ekleyin.
      </p>
    );
  }
  if (!status) return null;
  const errors = status.compileErrors ?? [];
  const steps = status.definition?.steps ?? [];
  const questions = steps.reduce((n, s) => n + (s.fields?.length ?? 0), 0);

  return (
    <div className="rv-card" style={{ marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
        <span className={`rv-badge ${status.isActive ? 'rv-badge--ok' : 'rv-badge--muted'}`}>
          {status.isActive ? 'Aktif' : 'Pasif'}
        </span>
        {status.lockedAt && <span className="rv-badge rv-badge--warn">Kilitli — talep gelmiş</span>}
        {errors.length === 0 ? (
          <span className="rv-badge rv-badge--accent">
            Geçerli · {steps.length} adım · {questions} soru
          </span>
        ) : (
          <span className="rv-badge rv-badge--warn">{errors.length} eksik / hata</span>
        )}
      </div>
      {status.lockedAt && (
        <p className="rv-muted" style={{ margin: '0.75rem 0 0' }}>
          Bu sürümle gelen talepler var; sorular artık değiştirilemez. Değişiklik için sağ üstteki{' '}
          <strong>Yeni sürüm olarak kopyala</strong> düğmesini kullanın.
        </p>
      )}
      {errors.length > 0 && (
        <ul className="rv-list" style={{ marginTop: '0.75rem' }}>
          {errors.slice(0, 12).map((e, i) => (
            <li key={i} style={{ overflowWrap: 'anywhere' }}>
              <span>{humanPath(e.path)}</span>
              <span className="rv-muted">{e.message}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
