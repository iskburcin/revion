import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload';
import { formDefinitionSchema, piiFieldIds } from '@revion/schemas';
import { anyone, hasRole, isContentEditor } from '../access/roles';
import { doorSelect } from '../fields/common';
import { sameJson } from '../lib/stable-json';
import { auditAfterChange } from '../hooks/audit';

/**
 * Stepper form definitions as data (edited in the admin). The JSON is validated
 * with the SAME Zod schema the website uses; a referenced version is immutable,
 * so old leads stay interpretable — publish a new version instead.
 */
const piiIds = (definition: unknown): Set<string> => {
  const parsed = formDefinitionSchema.safeParse(definition);
  return new Set(parsed.success ? piiFieldIds(parsed.data) : []);
};

const protectReferencedVersions: CollectionBeforeChangeHook = async ({ operation, originalDoc, data, req }) => {
  if (operation !== 'update' || !originalDoc) return data;
  // Removing a pii flag would store personal data unencrypted: owners only.
  const before = piiIds(originalDoc.definition);
  const after = piiIds(data.definition ?? originalDoc.definition);
  if ([...before].some((id) => !after.has(id)) && !hasRole(req.user as never, 'owner')) {
    throw new Error('Kişisel veri (pii) işaretini yalnızca yönetici kaldırabilir.');
  }
  // Order-insensitive: jsonb reorders keys, plain JSON.stringify gave false positives.
  const definitionChanged = data.definition !== undefined && !sameJson(originalDoc.definition, data.definition);
  if (!definitionChanged) return data;
  const used = await req.payload.count({ collection: 'leads', where: { formDefinition: { equals: originalDoc.id } }, req });
  if (used.totalDocs > 0) {
    throw new Error('Bu form sürümüyle gelen talepler var; değişiklik için yeni bir sürüm oluşturun.');
  }
  return data;
};

export const FormDefinitions: CollectionConfig = {
  slug: 'form-definitions',
  labels: { singular: { tr: 'Form tanımı', en: 'Form definition' }, plural: { tr: 'Form tanımları', en: 'Form definitions' } },
  admin: {
    useAsTitle: 'formKey',
    defaultColumns: ['formKey', 'door', 'version', 'isActive'],
    group: { tr: 'Talepler', en: 'Leads' },
    description: { tr: 'Stepper formlarının adımları, alanları ve rehber notları.', en: 'Steps, fields and guide notes of the stepper forms.' },
  },
  access: { read: anyone, create: isContentEditor, update: isContentEditor, delete: isContentEditor },
  hooks: { beforeChange: [protectReferencedVersions], afterChange: [auditAfterChange] },
  fields: [
    { name: 'formKey', type: 'text', required: true, unique: true, label: { tr: 'Form anahtarı', en: 'Form key' }, admin: { description: 'ör. homeowners-v1' } },
    doorSelect(),
    { name: 'version', type: 'number', required: true, min: 1, label: { tr: 'Sürüm', en: 'Version' } },
    { name: 'isActive', type: 'checkbox', defaultValue: true, index: true, label: { tr: 'Aktif', en: 'Active' } },
    {
      name: 'definition',
      type: 'json',
      required: true,
      label: { tr: 'Tanım (JSON)', en: 'Definition (JSON)' },
      validate: (value: unknown) => {
        const result = formDefinitionSchema.safeParse(value);
        if (result.success) return true;
        return result.error.issues
          .slice(0, 5)
          .map((i) => `${i.path.join('.') || 'root'}: ${i.message}`)
          .join(' · ');
      },
    },
  ],
};
