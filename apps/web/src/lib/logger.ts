import {
  createConsoleTransport,
  createLogger,
  createMemoryTransport,
  type Logger,
} from '@revion/logger';

/**
 * App-wide log sink. The memory transport keeps the last records for the
 * diagnostics panel / future upload to the API (phase 2 HTTP transport).
 */
export const diagnostics = createMemoryTransport(200);
const transports = [createConsoleTransport(), diagnostics];

/**
 * Form fields that may carry personal data but are not in the default PII list.
 * A unit test asserts that every form field flagged `pii` is covered.
 */
export const APP_REDACT_KEYS = ['details', 'description', 'floor', 'floorType', 'answers', 'payload', 'city', 'company', 'attachments'] as const;

/** Factory used by every module in apps/web: one logger per module. */
export function createAppLogger(module: string): Logger {
  return createLogger({ module: `web/${module}`, transports, redactKeys: APP_REDACT_KEYS });
}
