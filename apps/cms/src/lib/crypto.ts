import { createCipheriv, createDecipheriv, createHmac, randomBytes } from 'node:crypto';

/**
 * Field-level encryption for lead PII (KVKK, data-model.md §2.1).
 * Format: `enc:v1:<iv b64>:<tag b64>:<ciphertext b64>` (AES-256-GCM, 96-bit IV).
 * A version prefix allows key rotation later (v2 = new key).
 */
const PREFIX = 'enc:v1:';

export class CryptoError extends Error {
  readonly code = 'crypto_failed';
}

function keyFrom(hex: string): Buffer {
  const key = Buffer.from(hex, 'hex');
  if (key.length !== 32) throw new CryptoError('Encryption key must be 32 bytes');
  return key;
}

export function isEncrypted(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith(PREFIX);
}

export function encrypt(plain: string, keyHex: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', keyFrom(keyHex), iv);
  const data = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  return `${PREFIX}${iv.toString('base64')}:${cipher.getAuthTag().toString('base64')}:${data.toString('base64')}`;
}

export function decrypt(value: string, keyHex: string): string {
  if (!isEncrypted(value)) throw new CryptoError('Value is not encrypted');
  const [iv, tag, data] = value.slice(PREFIX.length).split(':');
  if (!iv || !tag || data === undefined) throw new CryptoError('Malformed ciphertext');
  try {
    const decipher = createDecipheriv('aes-256-gcm', keyFrom(keyHex), Buffer.from(iv, 'base64'));
    decipher.setAuthTag(Buffer.from(tag, 'base64'));
    return Buffer.concat([decipher.update(Buffer.from(data, 'base64')), decipher.final()]).toString('utf8');
  } catch (cause) {
    throw new CryptoError('Decryption failed (wrong key or tampered data)', { cause });
  }
}

/** Normalises then HMACs a value so duplicates can be found without storing it in clear. */
export function blindIndex(value: string, keyHex: string): string {
  const normalised = value.toLowerCase().replace(/[\s()-]/g, '').replace(/^\+?90/, '0');
  return createHmac('sha256', keyFrom(keyHex)).update(normalised).digest('hex');
}
