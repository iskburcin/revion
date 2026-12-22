const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const cryptoRandom = (): number => {
  const buf = new Uint32Array(1);
  globalThis.crypto.getRandomValues(buf);
  return buf[0]! / 2 ** 32;
};

/**
 * Human-friendly record reference: `<PREFIX>-YYMMDD-XXXX` (no ambiguous 0/O/1/I).
 * Shared by leads (RV) and payment links (ODM); uniqueness is enforced by the database.
 */
export function createReference(prefix: string, now: Date = new Date(), random: () => number = cryptoRandom): string {
  const yy = String(now.getUTCFullYear()).slice(2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const suffix = Array.from({ length: 4 }, () => ALPHABET[Math.floor(random() * ALPHABET.length)]).join('');
  return `${prefix}-${yy}${mm}${dd}-${suffix}`;
}
