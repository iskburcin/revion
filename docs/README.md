# Documentation

## Public (in git)
| Folder | Contents |
|---|---|
| [`adr/`](adr/) | Architecture Decision Records (0001–0028) |
| [`architecture/`](architecture/) | Overview, phase-1 plan, data model |
| [`security/`](security/) | Threat model |
| [`devops/`](devops/) | Infrastructure, launch runbook ([`yayin-rehberi.md`](devops/yayin-rehberi.md), Turkish), local development, service-worker kill switch, virtual-POS application checklist ([`sanal-pos-basvuru.md`](devops/sanal-pos-basvuru.md)) |
| [`testing.md`](testing.md) | Test strategy |

## Private (`docs/private/`, gitignored)
Kept only on the owner's machine:
- `user-guide/`: admin panel guide for staff (Turkish).
- `developer/`: detailed developer docs, including a table-by-table database reference. Regenerate the schema reference with `node scripts/db-docs.mjs`.
- `changelog/`: version history.
- `questions/`: client and engineer questionnaires.
