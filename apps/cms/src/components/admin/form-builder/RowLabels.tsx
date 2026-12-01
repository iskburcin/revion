'use client';

import { useRowLabel } from '@payloadcms/ui';

type StepRow = { key?: string; title?: string; fields?: unknown[] };

/** "Adım 2 · Gürültü kaynağı (source) — 3 soru" */
export function StepRowLabel() {
  const { data, rowNumber } = useRowLabel<StepRow>();
  const count = data?.fields?.length ?? 0;
  return (
    <span style={{ overflowWrap: 'anywhere' }}>
      Adım {(rowNumber ?? 0) + 1}
      {data?.title ? ` · ${data.title}` : ''}
      {data?.key ? <span className="rv-muted"> ({data.key})</span> : null}
      <span className="rv-muted"> — {count} soru</span>
    </span>
  );
}

type QuestionRow = { key?: string; label?: string; required?: boolean; options?: unknown[] };

/** "Gürültü tipi (noiseType) · zorunlu · 3 seçenek" */
export function QuestionRowLabel() {
  const { data } = useRowLabel<QuestionRow>();
  return (
    <span style={{ overflowWrap: 'anywhere' }}>
      {data?.label || 'Yeni soru'}
      {data?.key ? <span className="rv-muted"> ({data.key})</span> : null}
      {data?.required ? <span className="rv-muted"> · zorunlu</span> : null}
      {data?.options?.length ? (
        <span className="rv-muted"> · {data.options.length} seçenek</span>
      ) : null}
    </span>
  );
}
