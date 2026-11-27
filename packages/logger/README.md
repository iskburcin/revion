# @revion/logger

Structured, PII-safe logging for every Revion package (browser and Node).

```ts
import { createLogger, createCorrelationId } from '@revion/logger';

const log = createLogger({ module: 'lead-form' }).child({ correlationId: createCorrelationId() });
log.info('step completed', { door: 'homeowners', step: 2 });
log.error('submit failed', { err });
```

## Design
- **Port/adapter:** `LogTransport` is the port. Shipped transports: `createConsoleTransport` (JSON lines on Node, readable objects in the browser) and `createMemoryTransport` (tests, diagnostics). Phase 2 adds an HTTP transport that ships browser logs to the API.
- **Levels:** `debug < info < warn < error`. Default from `NEXT_PUBLIC_LOG_LEVEL` / `LOG_LEVEL`, else `info` in production and `debug` otherwise.
- **KVKK / PII:** every record's context is deep-redacted (`DEFAULT_REDACT_KEYS`: name, email, phone, address, tckn, password, token, file, notes, message …). E-mail addresses and phone numbers inside free text are masked. Add domain keys with `redactKeys`.
- **Resilience:** a failing transport never throws into application code.
- **Correlation:** `child({ correlationId })` binds an id to every record of a flow.

## Rules
- Never call `console.*` directly (ESLint `no-console` enforces this); always use a logger.
- One logger per module: `createLogger({ module: 'storage/indexeddb' })`.

## Tests
`pnpm --filter @revion/logger test` — redaction, levels, child bindings, error serialisation, transport failure.
