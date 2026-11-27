'use client';

import { localize, type FieldDefinition, type Locale } from '@revion/schemas';
import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { GuideNote } from './guide-note';

/** Only known validation keys are translated; anything else gets a generic message. */
export function errorKey(error: string): string {
  return error.startsWith('validation.') ? error : 'validation.required';
}

export const fieldIds = (formId: string, fieldId: string) => ({
  input: `${formId}-${fieldId}`,
  help: `${formId}-${fieldId}-help`,
  error: `${formId}-${fieldId}-error`,
});

/** Shared label / help / error / guide chrome for every field type (DRY, a11y). */
export function FieldShell({
  field,
  formId,
  error,
  children,
  asFieldset = false,
}: {
  field: FieldDefinition;
  formId: string;
  error?: string;
  children: ReactNode;
  asFieldset?: boolean;
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const ids = fieldIds(formId, field.id);
  const label = (
    <>
      {localize(field.label, locale)}
      <span className="ml-2 text-xs font-normal text-muted">
        {field.required ? <span className="sr-only">({t('form.required')})</span> : `(${t('form.optional')})`}
      </span>
    </>
  );

  const body = (
    <>
      {field.help && (
        <p id={ids.help} className="mt-1 text-sm text-muted">
          {localize(field.help, locale)}
        </p>
      )}
      <div className="mt-3">{children}</div>
      {field.guide && <GuideNote guide={field.guide} />}
      <p id={ids.error} role={error ? 'alert' : undefined} className="mt-2 min-h-5 text-sm text-danger">
        {error ? t(errorKey(error) as never) : ''}
      </p>
    </>
  );

  if (asFieldset) {
    return (
      <fieldset className="min-w-0" aria-describedby={`${field.help ? ids.help : ''} ${ids.error}`.trim()}>
        <legend className="text-base font-semibold">{label}</legend>
        {body}
      </fieldset>
    );
  }
  return (
    <div>
      <label htmlFor={ids.input} className="text-base font-semibold">
        {label}
      </label>
      {body}
    </div>
  );
}
