# ADR-0009 — Revion-designed admin panel and invite-only onboarding

- Status: accepted (2026-12-01)
- Context: the owner found Payload's default admin hard to use and visually off-brand, and asked that "not everyone can log in" — adding staff must be a deliberate, controlled step.

## Decision

### Admin design: deep customisation of Payload (not a separate admin app)
- Keep Payload's admin (forms, access control, versions, uploads) and re-skin it:
  - `app/(payload)/custom.scss`: Revion tokens (warm neutrals, amber accent, Inter + Fraunces), pill buttons, cards, tables, login card. Component classes `rv-*` for our own views.
  - `admin.components.graphics.{Logo,Icon}` → `components/admin/Brand.tsx`.
  - `admin.components.views.dashboard` → `components/admin/Dashboard.tsx`: KPIs, role-aware quick actions, recent leads **without PII**, recent audit (owner only). All queries run with `overrideAccess: false`.
  - Custom views (e.g. `/admin/davet`) render Payload's `DefaultTemplate` themselves; the dashboard is already wrapped by Payload.
- Rejected: a hand-built admin SPA (duplicates auth, access control and forms; YAGNI).

### Staff onboarding: invitation only
- Nobody can create an account with a password chosen by someone else:
  - `users.access.create` allows only `req.context.invite === true` (set by the invite adapter). Generic `POST /api/users` → 403; the "Create new" button disappears.
  - The very first account still comes from Payload's first-register screen and becomes **owner**.
- `POST /api/users/invite` (owner only, body validated by `inviteUserSchema` from `@revion/schemas`):
  1. creates the user with a random 32-byte password nobody sees, `inviteStatus=pending`, `invitedBy`;
  2. issues a Payload reset token (`forgotPassword`, e-mail disabled) and stretches its expiry to **72 h** (normal password resets stay at 1 h);
  3. e-mails `${SERVER_URL}/admin/reset/<token>` (link built from server config only, never from request headers);
  4. audits `user.invited`. If SMTP fails the user is kept with `inviteStatus=send_failed`.
- `POST /api/users/:id/resend-invite` (owner only) issues a fresh token (the old one stops working) — refused for accepted or deactivated accounts.
- Accepting = setting a password through the link. An `afterOperation(resetPassword)` hook sets `inviteStatus=accepted`, `inviteAcceptedAt`, audits `user.activated`. Payload expires a used token immediately (single use).
- Public `forgot-password` for a not-yet-accepted invite is ignored (generic response, the 72 h token survives); only active users flip an invite to accepted.
- The daily `purgeExpired` job marks pending invites whose link expired as `expired`.

### Account lifecycle
- `isActive` (owner-only). Unticking it:
  - blocks login (`beforeLogin` → "Bu hesap devre dışı.", audited `user.login_blocked_inactive`; also blocks password reset because resetPassword runs `beforeLogin`);
  - clears all sessions (`auth.useSessions`) and any pending reset token, stamps `deactivatedAt`;
  - every access helper (`hasRole`, `isStaff`, `selfOrOwner`) treats inactive users as anonymous.
- At least one **active owner** must remain (role removal, deactivation, delete).
- Only owners may change roles, `isActive` or an e-mail address.

### Logging / audit hardening
- Logger redacts `resetPasswordToken`, `hash`, `salt`, `sessions`, `displayName`, `link`, `inviteLink`, `inviteUrl`; `maskString` replaces `/reset/<token>` in free text with `/reset/[TOKEN]`.
- Audit `changedFields` never lists auth internals (`hash`, `salt`, `resetPassword*`, `sessions`, `loginAttempts`, `lockUntil`).

## Consequences
- An SMTP server is required for onboarding (Mailpit locally at http://localhost:8026). If mail fails, the owner sees `send_failed` and can resend.
- Payload's built-in `/api/users/forgot-password` and `/login` have no IP rate limit of their own (login has lockout after 5 attempts); put one in front (reverse proxy) before go-live.
- 2FA and IP allow-listing were considered and deferred by the owner; revisit before go-live.
- Migration `20261201_124831_invites` adds the columns and marks pre-existing accounts as accepted.
