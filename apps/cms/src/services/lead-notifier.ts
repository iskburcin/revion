import type { Logger } from '@revion/logger';

/**
 * Port: tells the team a lead arrived. Never carries PII: only the reference and door.
 *
 * Client decision S24 / v1 50 (2026-12-11): notifications wait. Phase 1 wires only
 * `LoggingLeadNotifier`; the e-mail adapter (`EmailLeadNotifier`, services/adapters.ts)
 * is switched on with M6 (ADR-0018).
 */
export interface LeadNotifier {
  leadReceived(info: { reference: string; door: string }): Promise<void>;
}

/** No-op adapter that leaves an audit line in the structured log. */
export class LoggingLeadNotifier implements LeadNotifier {
  constructor(private readonly logger: Logger) {}

  async leadReceived({ reference, door }: { reference: string; door: string }): Promise<void> {
    this.logger.info('lead notification skipped (no channel configured)', { reference, door });
  }
}
