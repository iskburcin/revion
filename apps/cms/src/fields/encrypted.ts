import type { Field, FieldHook, TextField } from 'payload';
import { getEnv } from '../env';
import { blindIndex, decrypt, encrypt, isEncrypted } from '../lib/crypto';

/**
 * Text field stored as AES-256-GCM ciphertext and shown decrypted in the admin.
 * Optionally maintains a blind index (HMAC) sibling field for duplicate search.
 */
const encryptHook: FieldHook = ({ value }) => {
  if (typeof value !== 'string' || value === '' || isEncrypted(value)) return value;
  return encrypt(value, getEnv().LEAD_ENCRYPTION_KEY);
};

const decryptHook: FieldHook = ({ value }) => {
  if (!isEncrypted(value)) return value;
  try {
    return decrypt(value, getEnv().LEAD_ENCRYPTION_KEY);
  } catch {
    return '[şifre çözülemedi]';
  }
};

export function encryptedText(
  name: string,
  label: { tr: string; en: string },
  options: { blindIndexField?: string; required?: boolean } = {},
): Field[] {
  const field: TextField = {
    name,
    type: 'text',
    label,
    required: options.required ?? false,
    admin: { description: { tr: 'Veritabanında şifreli saklanır (KVKK).', en: 'Stored encrypted (KVKK).' } },
    hooks: { beforeChange: [encryptHook], afterRead: [decryptHook] },
  };
  if (!options.blindIndexField) return [field];

  const indexHook: FieldHook = ({ siblingData }) => {
    const plain = siblingData?.[name];
    if (typeof plain !== 'string' || plain === '') return undefined;
    const value = isEncrypted(plain) ? decrypt(plain, getEnv().LEAD_ENCRYPTION_KEY) : plain;
    return blindIndex(value, getEnv().LEAD_HMAC_KEY);
  };
  return [
    field,
    {
      name: options.blindIndexField,
      type: 'text',
      index: true,
      admin: { hidden: true },
      access: { read: () => false, update: () => false },
      hooks: { beforeChange: [indexHook] },
    },
  ];
}

/** Staff notes: free text that may name the customer. Rows written before encryption stay readable. */
export const encryptedTextarea = (name: string, label: { tr: string; en: string }): Field => ({
  name,
  type: 'textarea',
  label,
  admin: { description: { tr: 'Veritabanında şifreli saklanır (KVKK).', en: 'Stored encrypted (KVKK).' } },
  hooks: { beforeChange: [encryptHook], afterRead: [decryptHook] },
});

type Sealed = { enc: string };
const isSealed = (value: unknown): value is Sealed =>
  typeof value === 'object' && value !== null && isEncrypted((value as Sealed).enc);

/** Encrypts a JSON value into a `{ enc }` envelope (stays valid JSON for the column). */
export function sealJson(value: unknown, keyHex: string): unknown {
  if (value === null || value === undefined || isSealed(value)) return value;
  return { enc: encrypt(JSON.stringify(value), keyHex) } satisfies Sealed;
}

export function openJson(value: unknown, keyHex: string): unknown {
  if (!isSealed(value)) return value;
  try {
    return JSON.parse(decrypt(value.enc, keyHex));
  } catch {
    return null;
  }
}

/** JSON field stored encrypted (free-text PII answers such as "details"). */
export const encryptedJson = (name: string, label: { tr: string; en: string }): Field => ({
  name,
  type: 'json',
  label,
  admin: { readOnly: true, description: { tr: 'Şifreli saklanır.', en: 'Stored encrypted.' } },
  hooks: {
    beforeChange: [({ value }) => sealJson(value, getEnv().LEAD_ENCRYPTION_KEY)],
    afterRead: [({ value }) => openJson(value, getEnv().LEAD_ENCRYPTION_KEY)],
  },
});
