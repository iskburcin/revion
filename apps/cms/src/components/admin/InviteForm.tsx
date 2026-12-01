'use client';

import { useState, type FormEvent } from 'react';

export interface PendingInvite {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
  readonly status: string;
  readonly invitedAt: string;
  readonly isActive: boolean;
}

const ROLE_OPTIONS = [
  {
    value: 'editor',
    label: 'İçerik editörü',
    hint: 'Kapılar, blog, görseller, formlar, site ayarları',
  },
  { value: 'sales', label: 'Satış', hint: 'Tüm talepler ve dosyaları' },
  { value: 'field', label: 'Saha / keşif ekibi', hint: 'Yalnızca kendisine atanan talepler' },
  { value: 'owner', label: 'Yönetici', hint: 'Her şey + kullanıcı yönetimi' },
] as const;

const STATUS: Record<string, { label: string; tone: string }> = {
  pending: { label: 'Bekliyor', tone: 'rv-badge--accent' },
  expired: { label: 'Süresi doldu', tone: 'rv-badge--warn' },
  send_failed: { label: 'Gönderilemedi', tone: 'rv-badge--warn' },
};

const ERRORS: Record<string, string> = {
  invalid_request: 'E-posta veya rol seçimi geçersiz.',
  user_exists: 'Bu e-posta ile bir kullanıcı zaten var.',
  forbidden: 'Bu işlem için yönetici olmanız gerekiyor.',
  invite_not_pending: 'Bu davet zaten kabul edilmiş.',
  user_inactive: 'Hesap devre dışı; önce aktif edin.',
};

async function post(url: string, body?: unknown) {
  const res = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: { 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = (await res.json().catch(() => ({}))) as { error?: string; status?: string };
  if (!res.ok) throw new Error(json.error ?? 'unknown');
  return json;
}

/** Invite form + pending invites (resend). Validation is re-done server-side with the shared schema. */
export function InviteForm({ pending }: { pending: PendingInvite[] }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [roles, setRoles] = useState<string[]>(['editor']);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage(null);
    try {
      const result = await post('/api/users/invite', {
        email: String(form.get('email') ?? '').trim(),
        displayName: String(form.get('displayName') ?? '').trim() || undefined,
        roles,
      });
      setMessage(
        result.status === 'send_failed'
          ? {
              ok: false,
              text: 'Kullanıcı oluşturuldu ama e-posta gönderilemedi. Aşağıdan yeniden gönderin.',
            }
          : {
              ok: true,
              text: 'Davet gönderildi. Kişi e-postadaki bağlantıdan şifresini belirleyecek (72 saat geçerli).',
            },
      );
      event.currentTarget.reset();
      window.setTimeout(() => window.location.reload(), 1200);
    } catch (err) {
      setMessage({
        ok: false,
        text: ERRORS[(err as Error).message] ?? 'Davet gönderilemedi. Lütfen tekrar deneyin.',
      });
    } finally {
      setBusy(false);
    }
  };

  const resend = async (id: string) => {
    setMessage(null);
    try {
      await post(`/api/users/${id}/resend-invite`);
      setMessage({
        ok: true,
        text: 'Yeni davet bağlantısı gönderildi; eski bağlantı artık geçersiz.',
      });
    } catch (err) {
      setMessage({ ok: false, text: ERRORS[(err as Error).message] ?? 'Gönderilemedi.' });
    }
  };

  const toggleRole = (value: string) =>
    setRoles((prev) => (prev.includes(value) ? prev.filter((r) => r !== value) : [...prev, value]));

  return (
    <div className="rv-grid rv-grid--2">
      <section className="rv-card" aria-labelledby="rv-invite-title">
        <h2 id="rv-invite-title">Yeni davet</h2>
        <form className="rv-form" onSubmit={onSubmit}>
          <label>
            E-posta
            <input name="email" type="email" required autoComplete="off" maxLength={254} />
          </label>
          <label>
            Ad soyad <span className="rv-muted">(isteğe bağlı)</span>
            <input name="displayName" type="text" maxLength={120} />
          </label>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem' }}>
              Rol(ler)
            </legend>
            <div className="rv-roles">
              {ROLE_OPTIONS.map((r) => (
                <label key={r.value} title={r.hint}>
                  <input
                    type="checkbox"
                    checked={roles.includes(r.value)}
                    onChange={() => toggleRole(r.value)}
                  />
                  {r.label}
                </label>
              ))}
            </div>
            <p className="rv-muted" style={{ fontSize: '0.8rem', margin: '0.5rem 0 0' }}>
              {ROLE_OPTIONS.filter((r) => roles.includes(r.value))
                .map((r) => `${r.label}: ${r.hint}`)
                .join(' · ') || 'En az bir rol seçin.'}
            </p>
          </fieldset>
          <button
            type="submit"
            className="rv-action rv-action--primary"
            disabled={busy || roles.length === 0}
            style={{ justifySelf: 'start', cursor: 'pointer' }}
          >
            {busy ? 'Gönderiliyor…' : 'Davet gönder'}
          </button>
          {message && (
            <p
              role="status"
              className={`rv-alert ${message.ok ? 'rv-alert--ok' : 'rv-alert--error'}`}
            >
              {message.text}
            </p>
          )}
        </form>
      </section>

      <section className="rv-card" aria-labelledby="rv-pending-title">
        <h2 id="rv-pending-title">Bekleyen davetler</h2>
        {pending.length === 0 ? (
          <p className="rv-empty">Bekleyen davet yok.</p>
        ) : (
          <ul className="rv-list">
            {pending.map((p) => (
              <li key={p.id}>
                <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                  <a href={`/admin/collections/users/${p.id}`}>{p.displayName || p.email}</a>
                  {p.displayName && (
                    <span className="rv-muted" style={{ display: 'block', fontSize: '0.8rem' }}>
                      {p.email}
                    </span>
                  )}
                </span>
                <span className={`rv-badge ${STATUS[p.status]?.tone ?? ''}`}>
                  {STATUS[p.status]?.label ?? p.status}
                </span>
                {p.isActive && (
                  <button
                    type="button"
                    className="rv-action"
                    onClick={() => void resend(p.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    Yeniden gönder
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
