'use client';

import { useDocumentInfo } from '@payloadcms/ui';
import { useState } from 'react';

/** Copies this version as the next (inactive) version and opens it. */
export function NewVersionButton() {
  const { id } = useDocumentInfo();
  const [busy, setBusy] = useState(false);
  if (!id) return null;

  const copy = async () => {
    if (!window.confirm('Bu formun bir kopyası yeni sürüm olarak (pasif) oluşturulsun mu?')) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/form-definitions/${id}/new-version`, {
        method: 'POST',
        credentials: 'include',
      });
      const json = (await res.json()) as { id?: string | number; error?: string };
      if (!res.ok || !json.id) throw new Error(json.error ?? 'failed');
      window.location.href = `/admin/collections/form-definitions/${json.id}`;
    } catch {
      window.alert('Yeni sürüm oluşturulamadı.');
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      className="rv-action"
      onClick={() => void copy()}
      disabled={busy}
      style={{ cursor: 'pointer' }}
    >
      {busy ? 'Kopyalanıyor…' : 'Yeni sürüm olarak kopyala'}
    </button>
  );
}
