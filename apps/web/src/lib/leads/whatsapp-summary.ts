import type { LeadSummaryLine } from '@zarf/schemas';

/**
 * Prefilled WhatsApp text for the pre-assessment hand-off (ADR-0023, developer
 * question D1: in phase 1 there is no server, so the visitor sends the summary
 * themselves). Built only from the non-PII summary (`summarizeLeadAnswers`): no name,
 * phone, e-mail, free text or files; the visitor sees and can edit it before sending.
 */
export interface WhatsappSummaryInput {
  /** Already-translated texts. */
  readonly greeting: string;
  readonly referenceLine: string;
  readonly projectTypeLine: string;
  readonly lines: readonly LeadSummaryLine[];
  /** Optional closing lines (e.g. "I can send the photos here"). */
  readonly closing?: readonly string[];
}

/** One line per answer; WhatsApp keeps the line breaks. Characters are left as typed. */
export function whatsappSummaryText({ greeting, referenceLine, projectTypeLine, lines, closing = [] }: WhatsappSummaryInput): string {
  const answerLines = lines.map((line) => `${line.label}: ${singleLine(line.value)}`);
  return [greeting, '', referenceLine, projectTypeLine, ...answerLines, ...(closing.length ? ['', ...closing] : [])].join('\n');
}

/**
 * A value never breaks the one-answer-per-line layout: control, zero-width and bidi
 * characters (render spoofing) are removed, whitespace runs collapse to one space.
 */
export function singleLine(value: string): string {
  return value.replace(/[\p{Cc}\p{Cf}]/gu, ' ').replace(/\s+/g, ' ').trim();
}
