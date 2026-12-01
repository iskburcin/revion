/** Banner above the users table: invite-only notice + primary action. */
export function UsersListHeader() {
  return (
    <div
      className="rv-card"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '1rem',
      }}
    >
      <div style={{ minWidth: 0 }}>
        <p className="rv-eyebrow">Davetle erişim</p>
        <p style={{ margin: 0 }}>
          Panele yalnızca davet edilen kişiler girebilir. Davet edilen kişi şifresini e-postadaki
          tek kullanımlık bağlantıdan kendisi belirler.
        </p>
      </div>
      <a className="rv-action rv-action--primary" href="/admin/davet">
        Kullanıcı davet et
      </a>
    </div>
  );
}
