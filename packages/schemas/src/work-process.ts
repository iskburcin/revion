import { z } from 'zod';
import { localizedStringSchema } from './i18n';

/**
 * The 7-step process (brief §6.3) and the measurement approach (brief §7), ADR-0025.
 * One source for the home page diagram, `/nasil-calisiyoruz` and the service pages.
 */
export const PROCESS_PHASES = ['understand', 'design', 'deliver'] as const;
export type ProcessPhase = (typeof PROCESS_PHASES)[number];

export const PROCESS_STEP_IDS = ['define', 'assess', 'measure', 'design', 'specify', 'install', 'verify'] as const;
export type ProcessStepId = (typeof PROCESS_STEP_IDS)[number];

export const processStepSchema = z.object({
  id: z.enum(PROCESS_STEP_IDS),
  phase: z.enum(PROCESS_PHASES),
  /** Runs only where required (measurement). */
  conditional: z.boolean().default(false),
  title: localizedStringSchema,
  /** One line, brief §6.3 wording (home page diagram). */
  summary: localizedStringSchema,
  /** What happens in this step (`/nasil-calisiyoruz`). */
  detail: localizedStringSchema,
  /** What the step leaves you with. */
  output: localizedStringSchema,
});
export type ProcessStep = z.infer<typeof processStepSchema>;

/** `preliminary` = ZARF's own check, `accredited` = an independent, accredited body's report. */
export const MEASUREMENT_KINDS = ['preliminary', 'accredited'] as const;
export type MeasurementKind = (typeof MEASUREMENT_KINDS)[number];

export const measurementTypeSchema = z.object({
  kind: z.enum(MEASUREMENT_KINDS),
  title: localizedStringSchema,
  who: localizedStringSchema,
  use: localizedStringSchema,
  /** What it must not be taken for. */
  limit: localizedStringSchema,
});

export const workProcessSchema = z.object({
  phases: z.record(z.enum(PROCESS_PHASES), localizedStringSchema),
  /** Exactly the seven steps, in order. */
  steps: z
    .array(processStepSchema)
    .refine((steps) => steps.map((s) => s.id).join() === PROCESS_STEP_IDS.join(), 'the seven steps of brief §6.3, in order'),
  measurement: z.object({
    /** States plainly that ZARF is not an accredited body (brand doc §3). */
    statement: localizedStringSchema,
    types: z
      .array(measurementTypeSchema)
      .refine((types) => types.map((x) => x.kind).join() === MEASUREMENT_KINDS.join(), 'both measurement kinds, in order'),
    principles: z.array(z.object({ title: localizedStringSchema, body: localizedStringSchema })).min(3).max(6),
    /** What the contract spells out (brief §7). */
    contract: z.array(localizedStringSchema).min(3).max(6),
  }),
});
export type WorkProcess = z.infer<typeof workProcessSchema>;
export type WorkProcessInput = z.input<typeof workProcessSchema>;
