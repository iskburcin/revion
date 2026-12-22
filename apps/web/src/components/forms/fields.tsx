'use client';

import { localize, type FieldDefinition, type Locale } from '@zarf/schemas';
import { Check } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Icon } from '@/components/ui/icon';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { errorKey, FieldShell, fieldIds } from './field-shell';

type Of<T extends FieldDefinition['type']> = Extract<FieldDefinition, { type: T }>;

interface FieldProps<F extends FieldDefinition> {
  field: F;
  formId: string;
  value: unknown;
  error?: string;
  onChange: (value: unknown) => void;
}

const inputClass = (error?: string) =>
  cn(
    'w-full rounded-xl border bg-surface px-4 py-3 text-base text-ink placeholder:text-muted transition focus:border-(--door)',
    error ? 'border-danger' : 'border-border-strong',
  );

const describedBy = (formId: string, field: FieldDefinition) => {
  const ids = fieldIds(formId, field.id);
  return `${field.help ? ids.help : ''} ${ids.error}`.trim();
};

/** Large tappable option cards (radio / checkbox semantics). */
export function ChoiceField({ field, formId, value, error, onChange }: FieldProps<Of<'choice'>>) {
  const locale = useLocale() as Locale;
  const t = useTranslations('form');
  const selected = field.multiple ? (Array.isArray(value) ? (value as string[]) : []) : value;

  const toggle = (option: string) => {
    if (!field.multiple) return onChange(option);
    const list = selected as string[];
    // "Emin değilim" is exclusive with the concrete choices.
    if (option === 'unsure') return onChange(list.includes('unsure') ? [] : ['unsure']);
    const without = list.filter((v) => v !== 'unsure');
    onChange(without.includes(option) ? without.filter((v) => v !== option) : [...without, option]);
  };

  return (
    <FieldShell field={field} formId={formId} error={error} asFieldset>
      {field.multiple && <p className="-mt-1 mb-3 text-xs text-muted">{t('selectMany')}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {field.options.map((option) => {
          const isOn = field.multiple ? (selected as string[]).includes(option.value) : selected === option.value;
          return (
            <label
              key={option.value}
              className={cn(
                'relative flex cursor-pointer items-start gap-3 rounded-2xl border bg-surface p-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-focus',
                isOn ? 'border-(--door) bg-[color-mix(in_srgb,var(--door)_8%,var(--surface))]' : 'border-border hover:border-muted',
              )}
            >
              <input
                type={field.multiple ? 'checkbox' : 'radio'}
                name={`${formId}-${field.id}`}
                value={option.value}
                checked={isOn}
                onChange={() => toggle(option.value)}
                // One-tap optional questions: tapping the chosen answer again clears it.
                onClick={() => {
                  if (!field.multiple && !field.required && isOn) onChange(undefined);
                }}
                className="sr-only"
              />
              {option.icon && <Icon name={option.icon} className="mt-0.5 h-5 w-5 shrink-0 text-(--door)" />}
              <span className="flex-1">
                <span className="block font-medium">{localize(option.label, locale)}</span>
                {option.hint && <span className="mt-0.5 block text-sm text-muted">{localize(option.hint, locale)}</span>}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center border transition',
                  field.multiple ? 'rounded-md' : 'rounded-full',
                  isOn ? 'border-(--door) bg-(--door) text-white dark:text-bg' : 'border-border-strong',
                )}
              >
                {isOn && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </span>
            </label>
          );
        })}
      </div>
    </FieldShell>
  );
}

export function TextField({ field, formId, value, error, onChange }: FieldProps<Of<'text' | 'textarea'>>) {
  const locale = useLocale() as Locale;
  const common = {
    id: fieldIds(formId, field.id).input,
    name: field.id,
    value: typeof value === 'string' ? value : '',
    maxLength: field.maxLength,
    required: field.required,
    'aria-invalid': Boolean(error),
    'aria-describedby': describedBy(formId, field),
    placeholder: field.placeholder ? localize(field.placeholder, locale) : undefined,
    className: inputClass(error),
    autoComplete: field.id === 'fullName' ? 'name' : field.id === 'company' ? 'organization' : field.id === 'city' ? 'address-level2' : 'off',
  };
  return (
    <FieldShell field={field} formId={formId} error={error}>
      {field.type === 'textarea' ? (
        <textarea {...common} rows={5} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input {...common} type="text" onChange={(e) => onChange(e.target.value)} />
      )}
    </FieldShell>
  );
}

export function NumberField({ field, formId, value, error, onChange }: FieldProps<Of<'number'>>) {
  return (
    <FieldShell field={field} formId={formId} error={error}>
      <div className="flex items-center gap-3">
        <input
          id={fieldIds(formId, field.id).input}
          name={field.id}
          type="number"
          inputMode="decimal"
          min={field.min}
          max={field.max}
          value={value === undefined || value === null ? '' : String(value)}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy(formId, field)}
          onChange={(e) => onChange(e.target.value)}
          className={cn(inputClass(error), 'max-w-48')}
        />
        {field.unit && <span className="text-muted">{field.unit}</span>}
      </div>
    </FieldShell>
  );
}

export function ContactField({ field, formId, value, error, onChange }: FieldProps<Of<'email' | 'tel'>>) {
  const locale = useLocale() as Locale;
  return (
    <FieldShell field={field} formId={formId} error={error}>
      <input
        id={fieldIds(formId, field.id).input}
        name={field.id}
        type={field.type}
        inputMode={field.type === 'tel' ? 'tel' : 'email'}
        autoComplete={field.type === 'tel' ? 'tel' : 'email'}
        value={typeof value === 'string' ? value : ''}
        required={field.required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(formId, field)}
        placeholder={field.placeholder ? localize(field.placeholder, locale) : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass(error)}
      />
    </FieldShell>
  );
}

export function ConsentField({ field, formId, value, error, onChange }: FieldProps<Of<'consent'>>) {
  const locale = useLocale() as Locale;
  const t = useTranslations('form');
  const tAll = useTranslations();
  const ids = fieldIds(formId, field.id);
  return (
    <div>
      {/* The whole label is the touch target (≥ 44 px tall). */}
      <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1 text-sm sm:text-base">
        <input
          id={ids.input}
          type="checkbox"
          checked={value === true}
          aria-invalid={Boolean(error)}
          aria-describedby={ids.error}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 h-6 w-6 shrink-0 accent-(--door)"
        />
        <span className="min-w-0 break-words">
          {localize(field.label, locale)}
        </span>
      </label>
      <Link
        href={field.documentHref}
        target="_blank"
        className="ml-9 inline-flex min-h-11 items-center font-medium text-(--door) underline underline-offset-2"
      >
        {t('consentLink')}
      </Link>
      <p id={ids.error} role={error ? 'alert' : undefined} className="mt-2 min-h-5 text-sm text-danger">
        {error ? tAll(errorKey(error) as never) : ''}
      </p>
    </div>
  );
}
