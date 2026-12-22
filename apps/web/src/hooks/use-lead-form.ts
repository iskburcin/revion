'use client';

import { createCorrelationId } from '@zarf/logger';
import { buildStepSchema, pruneHiddenOptions, type FormDefinition, type Locale } from '@zarf/schemas';
import {
  getUploadPolicy,
  InMemoryStorageProvider,
  sanitizeFileName,
  validateFiles,
  type DurationProbe,
  type RejectedFile,
  type StoredObjectMeta,
} from '@zarf/storage';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SubmitLeadResult } from '@/lib/leads/lead-service';
import { createAppLogger } from '@/lib/logger';
import { probeMediaDuration } from '@/lib/media-duration';
import { getDb, isIndexedDbAvailable, purgeStaleLocalData } from '@/lib/offline/db';
import { createDraftRecord, restoreDraft } from '@/lib/offline/draft-store';
import { currentPolicy, type PersistencePolicy } from '@/lib/offline/persistence-policy';
import { getClientServices, type ClientServices } from '@/lib/services';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'disabled' | 'error';
export type FieldErrors = Record<string, string>;

const SAVE_DEBOUNCE_MS = 400;

/** What was sent, kept in memory for the result screen (never persisted). */
export interface SubmittedSnapshot {
  readonly answers: Readonly<Record<string, unknown>>;
  readonly fileCount: number;
}
const EMPTY_SNAPSHOT: SubmittedSnapshot = { answers: {}, fileCount: 0 };

export interface UseLeadFormOptions {
  readonly form: FormDefinition;
  readonly locale: Locale;
  readonly services?: ClientServices;
  readonly policy?: PersistencePolicy;
  /** Answers pre-filled from the URL (door selection); they win over a restored draft. */
  readonly initialAnswers?: Readonly<Record<string, unknown>>;
  /** Reads recording lengths for the upload policy (injectable for tests). */
  readonly probeDuration?: DurationProbe<File>;
}

/**
 * State machine for a data-driven multi-step lead form:
 * answers, step navigation with per-step validation, draft persistence
 * (refresh/offline safe), file attachments and submission.
 */
export function useLeadForm({
  form,
  locale,
  services: injected,
  policy: injectedPolicy,
  initialAnswers,
  probeDuration = probeMediaDuration,
}: UseLeadFormOptions) {
  const services = injected ?? getClientServices();
  const policy = useMemo(() => injectedPolicy ?? currentPolicy(), [injectedPolicy]);
  const log = useMemo(
    () => createAppLogger('lead-form').child({ formId: form.id, correlationId: createCorrelationId() }),
    [form.id],
  );

  // Files are only written to browser storage when drafts are allowed AND the
  // origin may hold personal data (photos/videos can carry GPS metadata).
  const fileStore = useMemo(
    () => (policy.draftsEnabled && policy.persistPii ? services.files : new InMemoryStorageProvider()),
    [policy.draftsEnabled, policy.persistPii, services.files],
  );

  const [ready, setReady] = useState(false);
  const [restored, setRestored] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [files, setFiles] = useState<StoredObjectMeta[]>([]);
  const [rejected, setRejected] = useState<RejectedFile<File>[]>([]);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(policy.draftsEnabled ? 'idle' : 'disabled');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitLeadResult | null>(null);
  // Answers as submitted, for the result screen summary (memory only, never persisted).
  const [submitted, setSubmitted] = useState<SubmittedSnapshot>(EMPTY_SNAPSHOT);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // One idempotency key per submission attempt series; renewed after success/reset.
  const clientFormId = useRef<string>(createCorrelationId());
  // Keyed on content, not identity: callers may pass a fresh object on every render.
  const prefillKey = JSON.stringify(initialAnswers ?? {});
  const allFields = useMemo(() => form.steps.flatMap((s) => s.fields), [form]);

  // Restore draft + files once.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await services.drafts.purgeExpired(new Date());
        if (services.persistent && isIndexedDbAvailable()) {
          await purgeStaleLocalData(await getDb(), new Date(), policy.ttlDays);
        }
        if (policy.draftsEnabled) {
          const draft = await restoreDraft(services.drafts, form);
          const storedFiles = await fileStore.list(form.id);
          if (cancelled) return;
          if (draft) {
            setAnswers(draft.answers);
            setStepIndex(draft.stepIndex);
          }
          setFiles(storedFiles);
          setRestored(Boolean(draft) || storedFiles.length > 0);
        }
        const prefill = JSON.parse(prefillKey) as Record<string, unknown>;
        if (!cancelled && Object.keys(prefill).length > 0) {
          setAnswers((prev) => pruneHiddenOptions(allFields, { ...prev, ...prefill }));
          // Field ids only: the values are validated content keys, but keep logs minimal.
          log.info('answers pre-filled', { fields: Object.keys(prefill) });
        }
      } catch (err) {
        log.error('draft restore failed', { err });
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [form, allFields, policy.draftsEnabled, policy.ttlDays, services, fileStore, log, prefillKey]);

  const persist = useCallback(
    (nextAnswers: Record<string, unknown>, nextStep: number) => {
      if (!policy.draftsEnabled) return;
      clearTimeout(saveTimer.current);
      setSaveStatus('saving');
      saveTimer.current = setTimeout(async () => {
        try {
          await services.drafts.save(createDraftRecord(form, nextStep, nextAnswers, policy));
          setSaveStatus('saved');
        } catch (err) {
          setSaveStatus('error');
          log.error('draft save failed', { err });
        }
      }, SAVE_DEBOUNCE_MS);
    },
    [form, policy, services, log],
  );

  useEffect(() => () => clearTimeout(saveTimer.current), []);

  const setAnswer = useCallback(
    (fieldId: string, value: unknown) => {
      setAnswers((prev) => {
        // A changed answer can withdraw options of later questions (ADR-0023): drop those values.
        const next = pruneHiddenOptions(allFields, { ...prev, [fieldId]: value });
        persist(next, stepIndex);
        return next;
      });
      setErrors((prev) => {
        if (!(fieldId in prev)) return prev;
        const { [fieldId]: _removed, ...rest } = prev;
        return rest;
      });
    },
    [allFields, persist, stepIndex],
  );

  const step = form.steps[stepIndex]!;
  const isLast = stepIndex === form.steps.length - 1;

  const validateStep = useCallback(
    (index: number): boolean => {
      const target = form.steps[index]!;
      const filesField = target.fields.find((f) => f.type === 'files');
      const values = filesField
        ? { ...answers, [filesField.id]: files.map((f) => ({ id: f.key, name: f.name, size: f.size, type: f.type, kind: f.kind })) }
        : answers;
      const parsed = buildStepSchema(target).safeParse(values);
      if (parsed.success) {
        setErrors({});
        return true;
      }
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        next[key] ??= issue.message;
      }
      setErrors(next);
      log.info('step invalid', { step: target.id, fields: Object.keys(next) });
      return false;
    },
    [answers, files, form.steps, log],
  );

  const goTo = useCallback(
    (index: number) => {
      const bounded = Math.min(Math.max(0, index), form.steps.length - 1);
      setStepIndex(bounded);
      persist(answers, bounded);
    },
    [answers, form.steps.length, persist],
  );

  const next = useCallback(() => {
    if (!validateStep(stepIndex)) return false;
    log.info('step completed', { step: form.steps[stepIndex]!.id });
    goTo(stepIndex + 1);
    return true;
  }, [form.steps, goTo, log, stepIndex, validateStep]);

  const back = useCallback(() => goTo(stepIndex - 1), [goTo, stepIndex]);

  const addFiles = useCallback(
    async (policyId: string, picked: File[]) => {
      const uploadPolicy = getUploadPolicy(policyId);
      const existing = { count: files.length, bytes: files.reduce((sum, f) => sum + f.size, 0) };
      const validation = await validateFiles(picked, uploadPolicy, { existing, logger: log, probeDuration });
      setRejected(validation.rejected);
      const stored: StoredObjectMeta[] = [];
      for (const { file, kind } of validation.accepted) {
        try {
          const key = `${form.id}/${createCorrelationId()}`;
          stored.push(
            await fileStore.put(
              { key, owner: form.id, name: sanitizeFileName(file.name), type: file.type, size: file.size, kind },
              file,
            ),
          );
        } catch (err) {
          log.error('file store failed', { err });
          setRejected((prev) => [...prev, { file, code: 'total_too_large' }]);
        }
      }
      setFiles((prev) => [...prev, ...stored]);
      setErrors((prev) => {
        const filesField = step.fields.find((f) => f.type === 'files');
        if (!filesField || !(filesField.id in prev)) return prev;
        const { [filesField.id]: _r, ...rest } = prev;
        return rest;
      });
    },
    [files, form.id, log, fileStore, step.fields, probeDuration],
  );

  const removeFile = useCallback(
    async (key: string) => {
      await fileStore.delete(key);
      setFiles((prev) => prev.filter((f) => f.key !== key));
    },
    [fileStore],
  );

  const getFileBlob = useCallback(
    async (key: string) => (await fileStore.get(key))?.data ?? null,
    [fileStore],
  );

  const submit = useCallback(
    async (honeypot: string) => {
      if (!validateStep(stepIndex)) return;
      setSubmitting(true);
      setSubmitError(null);
      // A debounced save that fires after the submit would write the draft back.
      clearTimeout(saveTimer.current);
      try {
        const outcome = await services.leads.submit({
          form,
          answers,
          files,
          locale,
          honeypot,
          getFile: getFileBlob,
          clientFormId: clientFormId.current,
        });
        clientFormId.current = createCorrelationId();
        // Submitted: neither the answers nor the files stay in the browser, whatever the adapter.
        await services.drafts.remove(form.id);
        await fileStore.deleteByOwner(form.id);
        setSubmitted({ answers, fileCount: files.length });
        setResult(outcome);
      } catch (err) {
        const code = (err as { code?: string }).code ?? 'unknown';
        setSubmitError(code);
        log.error('submit failed', { err });
      } finally {
        setSubmitting(false);
      }
    },
    [answers, files, fileStore, form, getFileBlob, locale, log, services.drafts, services.leads, stepIndex, validateStep],
  );

  const reset = useCallback(async () => {
    clearTimeout(saveTimer.current);
    await services.drafts.remove(form.id);
    await fileStore.deleteByOwner(form.id);
    setAnswers({});
    setFiles([]);
    setErrors({});
    setRejected([]);
    setStepIndex(0);
    setRestored(false);
    setResult(null);
    setSubmitted(EMPTY_SNAPSHOT);
    setSaveStatus(policy.draftsEnabled ? 'idle' : 'disabled');
    log.info('form reset');
  }, [fileStore, form.id, log, policy.draftsEnabled, services]);

  return {
    ready,
    restored,
    policy,
    step,
    stepIndex,
    isLast,
    answers,
    errors,
    files,
    rejected,
    saveStatus,
    submitting,
    result,
    submitted,
    submitError,
    setAnswer,
    next,
    back,
    goTo,
    addFiles,
    removeFile,
    getFileBlob,
    submit,
    reset,
    dismissRestored: () => setRestored(false),
  };
}

export type LeadFormState = ReturnType<typeof useLeadForm>;
