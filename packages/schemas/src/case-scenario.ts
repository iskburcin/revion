import { z } from 'zod';
import { doorIdSchema } from './door';
import { localizedStringSchema } from './i18n';

/**
 * Case cards: problem → application → result (brand doc §5.6, plan Ç6; ADR-0021).
 * `illustrative` = "Örnek uygulama senaryosu": a typical case, never presented as a real
 * client project. `real` = "Vaka analizi": only with the client's permission on record.
 */
export const CASE_KINDS = ['illustrative', 'real'] as const;
export type CaseKind = (typeof CASE_KINDS)[number];

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be kebab-case');

export const caseImageSchema = z.object({
  /** Site-relative path or https URL. */
  src: z.string().regex(/^(\/|https:\/\/)/, 'site path or https URL'),
  alt: localizedStringSchema,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
export type CaseImage = z.infer<typeof caseImageSchema>;

export const caseScenarioSchema = z
  .object({
    slug: slugSchema,
    kind: z.enum(CASE_KINDS),
    door: doorIdSchema,
    title: localizedStringSchema,
    problem: localizedStringSchema,
    application: localizedStringSchema,
    result: localizedStringSchema,
    image: caseImageSchema.optional(),
    /** Real cases only: the client agreed to publication (recorded by the owner). */
    permissionConfirmed: z.boolean().default(false),
    order: z.number().int().nonnegative().default(0),
  })
  .superRefine((value, ctx) => {
    if (value.kind === 'real' && !value.permissionConfirmed)
      ctx.addIssue({ code: 'custom', path: ['permissionConfirmed'], message: 'a real case needs the client’s permission' });
  });
export type CaseScenario = z.infer<typeof caseScenarioSchema>;
export type CaseScenarioInput = z.input<typeof caseScenarioSchema>;
