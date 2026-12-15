import { createLogger, type Logger } from '@revion/logger';

/** Lead fields that hold personal data on top of the default PII list. */
export const CMS_REDACT_KEYS = [
  'fullName',
  'details',
  // Pre-analysis free text (ADR-0018).
  'description',
  'floor',
  'floorType',
  'contact',
  'privateAnswers',
  'company',
  'city',
  'originalName',
  'objectKey',
  // Auth / invitations (ADR-0009).
  'resetPasswordToken',
  'hash',
  'salt',
  'sessions',
  'displayName',
  'link',
  'inviteLink',
  'inviteUrl',
] as const;

/** One logger per module; JSON lines on stdout (collected by Docker / Loki). */
export function createCmsLogger(module: string): Logger {
  return createLogger({ module: `cms/${module}`, redactKeys: CMS_REDACT_KEYS });
}
