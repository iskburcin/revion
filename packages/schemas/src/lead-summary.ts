import type { FormDefinition } from './form-definition';
import { localize, type Locale } from './i18n';
import { isFieldVisible, isOptionVisible } from './lead';

/**
 * Digits, "@" or a link in a short text answer (city / district) mean a phone number, an e-mail or
 * a street address was typed there: the line is left out, so it never reaches the WhatsApp URL.
 */
const CONTACT_LIKE = /[\p{Nd}@]|https?:|www\./iu;

/** One line of the answer summary ("Mekân veya tesis türü: Konut"). */
export interface LeadSummaryLine {
  readonly fieldId: string;
  readonly label: string;
  readonly value: string;
}

/**
 * Plain-language summary of a lead's answers for the result screen and the WhatsApp
 * hand-off (ADR-0023). Data-driven from the form definition, in field order.
 *
 * Never included: personal-data fields (`pii`: name, phone, e-mail, free text, files),
 * consent, hidden fields and options that are no longer offered. What is left are
 * content keys rendered as their labels, numbers with their unit and short non-PII
 * text (city / district) unless it looks like contact details.
 */
export function summarizeLeadAnswers(
  form: FormDefinition,
  answers: Readonly<Record<string, unknown>>,
  locale: Locale,
): LeadSummaryLine[] {
  const lines: LeadSummaryLine[] = [];
  const all = answers as Record<string, unknown>;
  for (const field of form.steps.flatMap((step) => step.fields)) {
    if (field.pii || !isFieldVisible(field, all)) continue;
    const raw = answers[field.id];
    let value: string | null = null;
    switch (field.type) {
      case 'choice': {
        const picked = Array.isArray(raw) ? raw : raw === undefined || raw === '' ? [] : [raw];
        const labels = field.options
          .filter((o) => picked.includes(o.value) && isOptionVisible(o, all))
          .map((o) => localize(o.label, locale));
        value = labels.length ? labels.join(', ') : null;
        break;
      }
      case 'number': {
        const n = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : NaN;
        value = Number.isFinite(n) ? `${n.toLocaleString(locale)}${field.unit ? ` ${field.unit}` : ''}` : null;
        break;
      }
      case 'text':
        value = typeof raw === 'string' && raw.trim() !== '' && !CONTACT_LIKE.test(raw) ? raw.trim().slice(0, field.maxLength) : null;
        break;
      // textarea, contact, files and consent never go into the summary.
      default:
        value = null;
    }
    if (value !== null) lines.push({ fieldId: field.id, label: localize(field.label, locale), value });
  }
  return lines;
}
