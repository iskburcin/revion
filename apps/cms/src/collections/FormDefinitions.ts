import { randomBytes } from 'node:crypto';
import type {
  CollectionAfterChangeHook,
  CollectionBeforeDeleteHook,
  CollectionConfig,
  Field,
  FieldAccess,
  PayloadRequest,
} from 'payload';
import { piiFieldIds, type FormDefinition } from '@revion/schemas';
import { anyone, hasRole, isContentEditor } from '../access/roles';
import { doorSelect } from '../fields/common';
import { FORM_BLOCKS, keyField } from '../forms/blocks';
import { saveBuilderDoc, withFreshIds } from '../forms/persist';
import { definitionHash, toFormDefinition, type FormBuilderDoc } from '../forms/to-form-definition';
import { auditAfterChange, auditAfterDelete } from '../hooks/audit';
import { errorResponse, HttpError, jsonResponse } from '../lib/http';
import { createCmsLogger } from '../lib/logger';
import { userError } from '../lib/user-error';

/**
 * Stepper forms, edited visually (ADR-0011, 08-cms-content-model.md §8.6).
 *
 * Editors build steps → questions (blocks). After every save the builder is
 * compiled into `definition` — the JSON snapshot lead intake validates with the
 * SAME Zod schema as the website. Once the first lead arrives the version is
 * locked (`lockedAt`); changes go through "Yeni sürüm olarak kopyala".
 */

const log = createCmsLogger('form-definitions');
const SLUG = 'form-definitions';

type StoredForm = FormBuilderDoc & {
  id: string | number;
  isActive?: boolean | null;
  lockedAt?: string | null;
  definition?: FormDefinition | null;
  definitionHash?: string | null;
};

const unlocked: FieldAccess = ({ doc }) => !(doc as StoredForm | undefined)?.lockedAt;

async function countLeads(req: PayloadRequest, id: string | number) {
  const { totalDocs } = await req.payload.count({
    collection: 'leads',
    where: { formDefinition: { equals: id } },
    overrideAccess: true,
    req,
  });
  return totalDocs;
}

/** Compiles the builder after each save (inside the request transaction; throwing rolls it back). */
const compileDefinition: CollectionAfterChangeHook = async ({ doc, previousDoc, req, context }) => {
  if (context?.skipCompile) return doc;
  const current = doc as StoredForm;
  const before = previousDoc as StoredForm | undefined;
  const full = (await req.payload.findByID({
    collection: SLUG,
    id: current.id,
    locale: 'all',
    depth: 0,
    overrideAccess: true,
    req,
  })) as unknown as StoredForm;
  const result = toFormDefinition(full);

  if (!result.ok) {
    if (current.isActive) {
      const list = result.issues
        .slice(0, 5)
        .map((i) => `${i.path}: ${i.message}`)
        .join(' · ');
      throw userError(`Aktif form kaydedilemedi, eksik/hatalı alanlar var: ${list}`);
    }
    await req.payload.db.updateOne({
      collection: SLUG,
      id: current.id,
      data: { compileErrors: result.issues },
      req,
    });
    return { ...doc, compileErrors: result.issues };
  }

  const hash = definitionHash(result.value);
  // Layer 3 of the lock (field access + delete guard are the others).
  // Belt and braces: also refuse when leads exist but the lock stamp is missing (e.g. a race with intake).
  const changed = Boolean(before?.definitionHash) && before?.definitionHash !== hash;
  if (changed && (before?.lockedAt || (await countLeads(req, current.id)) > 0)) {
    throw userError(
      'Bu form sürümü kilitli (talep gelmiş). Değişiklik için "Yeni sürüm olarak kopyala" kullanın.',
    );
  }
  // Removing a pii flag would store personal data unencrypted: owners only.
  const piiBefore = new Set(before?.definition ? piiFieldIds(before.definition) : []);
  const piiAfter = new Set(piiFieldIds(result.value));
  if ([...piiBefore].some((id) => !piiAfter.has(id)) && !hasRole(req.user as never, 'owner')) {
    throw userError('Kişisel veri işaretini yalnızca yönetici kaldırabilir.');
  }
  const data = { definition: result.value, definitionHash: hash, compileErrors: null };
  await req.payload.db.updateOne({ collection: SLUG, id: current.id, data, req });
  return { ...doc, ...data };
};

/** A version referenced by leads must never be deleted (leads would become uninterpretable). */
const preventDeletingUsedForms: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const form = (await req.payload.findByID({
    collection: SLUG,
    id,
    depth: 0,
    overrideAccess: true,
    req,
  })) as unknown as StoredForm;
  if (form.lockedAt || (await countLeads(req, id)) > 0) {
    throw userError(
      'Bu form sürümüne bağlı talepler var; silinemez. Gerekirse "Aktif" işaretini kaldırın.',
    );
  }
};

/** POST /api/form-definitions/:id/new-version — copies a (locked) version as the next, inactive version. */
async function newVersion(req: PayloadRequest): Promise<Response> {
  try {
    if (!hasRole(req.user as never, 'owner', 'editor')) throw new HttpError(403, 'forbidden');
    const id = String(req.routeParams?.id ?? '');
    const source = (await req.payload
      .findByID({ collection: SLUG, id, locale: 'all', depth: 0, overrideAccess: true, req })
      .catch(() => null)) as unknown as StoredForm | null;
    if (!source) throw new HttpError(404, 'not_found');
    const base = source.formKey.replace(/-v\d+$/, '');
    // Next number within the same form family ("homeowners-v1", "-v2", …).
    const { docs } = await req.payload.find({
      collection: SLUG,
      where: { formKey: { like: base } },
      limit: 200,
      depth: 0,
      overrideAccess: true,
      req,
    });
    const prefix = `${base}-v`;
    const taken = (docs as unknown as StoredForm[]).map((d) => {
      const rest = d.formKey.startsWith(prefix) ? d.formKey.slice(prefix.length) : '';
      return /^\d+$/.test(rest) ? Number(rest) : 0;
    });
    const version = Math.max(source.version, ...taken) + 1;
    const copy: FormBuilderDoc = {
      formKey: `${base}-v${version}`,
      door: source.door,
      version,
      steps: withFreshIds(source.steps ?? [], () => randomBytes(12).toString('hex')),
    };
    const newId = await saveBuilderDoc(req.payload, copy, { extra: { isActive: false }, req });
    log.info('form version copied', { from: String(source.id), to: String(newId), version });
    return jsonResponse({ id: newId, formKey: copy.formKey, version }, 201);
  } catch (err) {
    if (!(err instanceof HttpError)) log.error('new form version failed', { err });
    return errorResponse(err);
  }
}

export const FormDefinitions: CollectionConfig = {
  slug: SLUG,
  labels: {
    singular: { tr: 'Form tanımı', en: 'Form definition' },
    plural: { tr: 'Form tanımları', en: 'Form definitions' },
  },
  admin: {
    useAsTitle: 'formKey',
    defaultColumns: ['formKey', 'door', 'version', 'isActive', 'lockedAt'],
    group: { tr: 'Talepler', en: 'Leads' },
    description: {
      tr: 'Sitedeki adım adım formların soruları. Adımlar → sorular → seçenekler; her soruya bilgi kutusu ve blog yazısı bağlanabilir.',
      en: 'Questions of the stepper forms: steps → questions → options, with info boxes and blog links.',
    },
    components: {
      edit: {
        beforeDocumentControls: [
          '/components/admin/form-builder/NewVersionButton#NewVersionButton',
        ],
      },
    },
  },
  access: {
    read: anyone,
    create: isContentEditor,
    update: isContentEditor,
    delete: isContentEditor,
  },
  endpoints: [{ path: '/:id/new-version', method: 'post', handler: newVersion }],
  hooks: {
    beforeDelete: [preventDeletingUsedForms],
    afterChange: [compileDefinition, auditAfterChange],
    afterDelete: [auditAfterDelete],
  },
  fields: [
    {
      name: 'status',
      type: 'ui',
      admin: {
        components: { Field: '/components/admin/form-builder/CompileStatus#CompileStatus' },
      },
    },
    {
      name: 'steps',
      type: 'array',
      dbName: 'fd_steps',
      label: { tr: 'Adımlar', en: 'Steps' },
      labels: { singular: { tr: 'Adım', en: 'Step' }, plural: { tr: 'Adımlar', en: 'Steps' } },
      access: { update: unlocked },
      admin: {
        initCollapsed: true,
        components: { RowLabel: '/components/admin/form-builder/RowLabels#StepRowLabel' },
      },
      fields: [
        {
          type: 'row',
          fields: [
            keyField({ tr: 'Adım anahtarı', en: 'Step key' }),
            {
              name: 'title',
              type: 'text',
              required: true,
              localized: true,
              label: { tr: 'Adım başlığı', en: 'Step title' },
              admin: { width: '67%' },
            },
          ],
        },
        {
          name: 'description',
          type: 'textarea',
          localized: true,
          label: { tr: 'Adım açıklaması', en: 'Description' },
        },
        {
          name: 'fields',
          type: 'blocks',
          minRows: 1,
          label: { tr: 'Sorular', en: 'Questions' },
          labels: {
            singular: { tr: 'Soru', en: 'Question' },
            plural: { tr: 'Sorular', en: 'Questions' },
          },
          blocks: FORM_BLOCKS,
          admin: { initCollapsed: true },
        },
      ],
    },
    // --- sidebar ---
    {
      name: 'formKey',
      type: 'text',
      required: true,
      unique: true,
      label: { tr: 'Form anahtarı', en: 'Form key' },
      access: { update: unlocked },
      admin: { position: 'sidebar', description: 'ör. homeowners-v1' },
    },
    { ...doorSelect(), access: { update: unlocked }, admin: { position: 'sidebar' } } as Field,
    {
      name: 'version',
      type: 'number',
      required: true,
      min: 1,
      label: { tr: 'Sürüm', en: 'Version' },
      access: { update: unlocked },
      admin: { position: 'sidebar' },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      label: { tr: 'Aktif (sitede kullanılıyor)', en: 'Active' },
      admin: {
        position: 'sidebar',
        description: {
          tr: 'Aktif form iki dilde de eksiksiz olmalıdır.',
          en: 'An active form must be complete in both languages.',
        },
      },
    },
    {
      name: 'lockedAt',
      type: 'date',
      label: { tr: 'Kilit tarihi (ilk talep)', en: 'Locked at' },
      access: { update: () => false },
      admin: { position: 'sidebar', readOnly: true },
    },
    // --- compiled output (written by the compile hook only) ---
    {
      name: 'definition',
      type: 'json',
      label: { tr: 'Derlenmiş tanım (salt okunur)', en: 'Compiled definition' },
      access: { create: () => false, update: () => false },
      admin: { readOnly: true, hidden: true },
    },
    {
      name: 'definitionHash',
      type: 'text',
      access: { create: () => false, update: () => false },
      admin: { readOnly: true, hidden: true },
    },
    {
      name: 'compileErrors',
      type: 'json',
      access: {
        read: ({ req }) => hasRole(req.user as never, 'owner', 'editor'),
        create: () => false,
        update: () => false,
      },
      admin: { readOnly: true, hidden: true },
    },
  ],
};
