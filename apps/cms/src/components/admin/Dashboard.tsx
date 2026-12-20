import type { AdminViewServerProps } from 'payload';
import { hasRole, type Role } from '../../access/roles';

/**
 * ZARF Akustik dashboard (replaces Payload's default collection grid).
 * Role-aware: every query runs with the signed-in user's access rules
 * (overrideAccess: false), so nobody sees counts or items they may not read.
 * Shows lead references only — never names, phones or e-mails.
 */

type User = {
  id: number | string;
  displayName?: string | null;
  email?: string;
  roles?: Role[] | null;
};

const STATUS_LABELS: Record<string, string> = {
  new: 'Yeni',
  contacted: 'Arandı',
  survey_scheduled: 'Keşif planlandı',
  quoted: 'Teklif verildi',
  won: 'Kazanıldı',
  lost: 'Kaybedildi',
  spam: 'Spam',
};

const DOOR_LABELS: Record<string, string> = {
  homeowners: 'Ev & Konut',
  mechanical: 'Mekanik & Tesisat',
  projects: 'İnşaat & Projeler',
  engineering: 'Stüdyo & Endüstriyel',
};

const fmt = (value?: string) =>
  value
    ? new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short' }).format(
        new Date(value),
      )
    : '';

/** ISO timestamp `days` ago (outside render: the dashboard is a server component, computed per request). */
const daysAgoIso = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

export async function Dashboard(props: AdminViewServerProps) {
  const { initPageResult } = props;
  const { req } = initPageResult;
  const { payload } = req;
  const user = req.user as unknown as User | null;
  const canLeads = hasRole(user, 'owner', 'sales', 'field');
  const canContent = hasRole(user, 'owner', 'editor');
  const isOwner = hasRole(user, 'owner');
  const asUser = { user: req.user, overrideAccess: false, req } as const;
  const weekAgo = daysAgoIso(7);

  const safeCount = async (fn: () => Promise<{ totalDocs: number }>) => {
    try {
      return (await fn()).totalDocs;
    } catch {
      return null;
    }
  };

  const [newLeads, weekLeads, pendingFiles, publishedPosts, recentLeads, recentAudit] =
    await Promise.all([
      canLeads
        ? safeCount(() =>
            payload.count({ collection: 'leads', where: { status: { equals: 'new' } }, ...asUser }),
          )
        : null,
      canLeads
        ? safeCount(() =>
            payload.count({
              collection: 'leads',
              where: { createdAt: { greater_than: weekAgo } },
              ...asUser,
            }),
          )
        : null,
      canLeads
        ? safeCount(() =>
            payload.count({
              collection: 'lead-files',
              where: { scanStatus: { in: ['awaiting_upload', 'pending'] } },
              ...asUser,
            }),
          )
        : null,
      canContent
        ? safeCount(() =>
            payload.count({
              collection: 'blog-posts',
              where: { _status: { equals: 'published' } },
              ...asUser,
            }),
          )
        : null,
      canLeads
        ? payload
            .find({
              collection: 'leads',
              sort: '-createdAt',
              limit: 6,
              depth: 0,
              select: { reference: true, door: true, status: true, createdAt: true },
              ...asUser,
            })
            .then(
              (r) =>
                r.docs as unknown as {
                  id: string;
                  reference: string;
                  door: string;
                  status: string;
                  createdAt: string;
                }[],
            )
            .catch(() => [])
        : [],
      isOwner
        ? payload
            .find({ collection: 'audit-logs', sort: '-occurredAt', limit: 6, depth: 0, ...asUser })
            .then((r) => r.docs as unknown as { id: string; action: string; occurredAt: string }[])
            .catch(() => [])
        : [],
    ]);

  const kpis = [
    {
      label: 'Yeni talepler',
      value: newLeads,
      href: '/admin/collections/leads?where[status][equals]=new',
      accent: true,
    },
    { label: 'Son 7 günde gelen', value: weekLeads, href: '/admin/collections/leads' },
    {
      label: 'Taramada bekleyen dosya',
      value: pendingFiles,
      href: '/admin/collections/lead-files',
    },
    { label: 'Yayındaki yazılar', value: publishedPosts, href: '/admin/collections/blog-posts' },
  ].filter((k) => k.value !== null);

  const actions = [
    canContent && {
      label: 'Yeni blog yazısı',
      href: '/admin/collections/blog-posts/create',
      primary: true,
    },
    canContent && { label: 'Kapıları düzenle', href: '/admin/collections/doors' },
    canContent && { label: 'Form tanımları', href: '/admin/collections/form-definitions' },
    canLeads && { label: 'Tüm talepler', href: '/admin/collections/leads' },
    isOwner && { label: 'Kullanıcı davet et', href: '/admin/davet' },
    canContent && { label: 'Site ayarları', href: '/admin/globals/site-settings' },
  ].filter(Boolean) as { label: string; href: string; primary?: boolean }[];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar';

  return (
    // Payload already wraps the dashboard in its default template (nav + header).
    <div className="rv-page">
      <header className="rv-hero">
        <div>
          <p className="rv-eyebrow">ZARF Akustik yönetim paneli</p>
          <h1 className="rv-title">
            {greeting}
            {user?.displayName ? `, ${user.displayName}` : ''}
          </h1>
        </div>
        <p className="rv-muted" style={{ margin: 0 }}>
          {new Intl.DateTimeFormat('tr-TR', { dateStyle: 'full' }).format(new Date())}
        </p>
      </header>

      {kpis.length > 0 && (
        <section className="rv-grid" aria-label="Özet" style={{ marginBottom: '1.5rem' }}>
          {kpis.map((k) => (
            <a
              key={k.label}
              href={k.href}
              className="rv-card"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <p className="rv-kpi__label">{k.label}</p>
              <p className={`rv-kpi__value${k.accent ? ' rv-kpi__value--accent' : ''}`}>
                {k.value}
              </p>
            </a>
          ))}
        </section>
      )}

      <section
        className="rv-card"
        style={{ marginBottom: '1.5rem' }}
        aria-labelledby="rv-actions-title"
      >
        <h2 id="rv-actions-title">Hızlı işlemler</h2>
        <div className="rv-actions">
          {actions.map((a) => (
            <a
              key={a.href}
              href={a.href}
              className={`rv-action${a.primary ? ' rv-action--primary' : ''}`}
            >
              {a.label}
            </a>
          ))}
        </div>
      </section>

      <div className="rv-grid rv-grid--2">
        {canLeads && (
          <section className="rv-card" aria-labelledby="rv-leads-title">
            <h2 id="rv-leads-title">Son talepler</h2>
            {recentLeads.length === 0 ? (
              <p className="rv-empty">
                Henüz talep yok. Web sitesindeki ön analiz formlarından gelenler burada listelenir.
              </p>
            ) : (
              <ul className="rv-list">
                {recentLeads.map((l) => (
                  <li key={l.id}>
                    <a href={`/admin/collections/leads/${l.id}`}>{l.reference}</a>
                    <span className="rv-muted">{DOOR_LABELS[l.door] ?? l.door}</span>
                    <span className={`rv-badge${l.status === 'new' ? ' rv-badge--accent' : ''}`}>
                      {STATUS_LABELS[l.status] ?? l.status}
                    </span>
                    <span className="rv-muted" style={{ fontSize: '0.8rem' }}>
                      {fmt(l.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {isOwner && (
          <section className="rv-card" aria-labelledby="rv-audit-title">
            <h2 id="rv-audit-title">Son hareketler</h2>
            {recentAudit.length === 0 ? (
              <p className="rv-empty">Henüz kayıt yok.</p>
            ) : (
              <ul className="rv-list">
                {recentAudit.map((a) => (
                  <li key={a.id}>
                    <span style={{ fontWeight: 600 }}>{a.action}</span>
                    <span className="rv-muted" style={{ fontSize: '0.8rem' }}>
                      {fmt(a.occurredAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p style={{ margin: '0.8rem 0 0' }}>
              <a href="/admin/collections/audit-logs" className="rv-action">
                Tüm denetim kayıtları
              </a>
            </p>
          </section>
        )}

        {!canLeads && !isOwner && (
          <section className="rv-card">
            <h2>İçerik</h2>
            <p className="rv-empty">
              Kapılar, blog yazıları ve görseller soldaki menüden düzenlenir.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
