const KNOWN_ERRORS = new Set(['lead_invalid', 'spam_detected', 'network_error', 'rate_limited']);

/** Maps service/storage error codes to translated message keys (`form.errors.*`). */
export function submitErrorKey(code: string): string {
  if (code === 'unavailable' || code === 'upload_failed') return 'network_error';
  return KNOWN_ERRORS.has(code) ? code : 'unknown';
}
