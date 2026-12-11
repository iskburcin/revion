'use client';

import type { FieldDefinition } from '@revion/schemas';
import { acceptAttribute, FILE_KINDS, getUploadPolicy, sanitizeFileName, type RejectedFile, type StoredObjectMeta } from '@revion/storage';
import { FileAudio, FileText, FileVideo, ImageIcon, Trash2, Upload } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type DragEvent } from 'react';
import { cn, formatBytes } from '@/lib/utils';
import { FieldShell, fieldIds } from './field-shell';

type FilesFieldDefinition = Extract<FieldDefinition, { type: 'files' }>;

const CATEGORY_ICON = { image: ImageIcon, video: FileVideo, audio: FileAudio, document: FileText, drawing: FileText } as const;

function Thumbnail({ meta, load }: { meta: StoredObjectMeta; load: (key: string) => Promise<Blob | null> }) {
  const kind = FILE_KINDS[meta.kind as keyof typeof FILE_KINDS];
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!kind?.previewable) return;
    let objectUrl: string | null = null;
    let cancelled = false;
    load(meta.key).then((blob) => {
      if (!blob || cancelled) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [kind?.previewable, load, meta.key]);

  const FallbackIcon = CATEGORY_ICON[kind?.category ?? 'document'];
  return url ? (
    <img src={url} alt="" className="h-12 w-12 rounded-lg object-cover" />
  ) : (
    <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-surface-2 text-(--door)">
      <FallbackIcon className="h-6 w-6" aria-hidden="true" />
    </span>
  );
}

/**
 * File picker with drag & drop. Files are validated by @revion/storage
 * (limits + magic bytes) and kept in IndexedDB until submission.
 */
export function FilesField({
  field,
  formId,
  files,
  rejected,
  error,
  onAdd,
  onRemove,
  loadBlob,
}: {
  field: FilesFieldDefinition;
  formId: string;
  files: StoredObjectMeta[];
  rejected: RejectedFile<File>[];
  error?: string;
  onAdd: (files: File[]) => void;
  onRemove: (key: string) => void;
  loadBlob: (key: string) => Promise<Blob | null>;
}) {
  const t = useTranslations('form.files');
  const locale = useLocale();
  const policy = getUploadPolicy(field.policyId);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    onAdd([...event.dataTransfer.files]);
  };

  return (
    <FieldShell field={field} formId={formId} error={error}>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-8 text-center transition',
          dragging ? 'border-(--door) bg-surface-2' : 'border-border',
        )}
      >
        <Upload className="h-8 w-8 text-(--door)" aria-hidden="true" />
        <p className="text-sm text-muted">{t('drop')}</p>
        <button type="button" onClick={() => inputRef.current?.click()} className="rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium hover:border-(--door)">
          {t('choose')}
        </button>
        <input
          ref={inputRef}
          id={fieldIds(formId, field.id).input}
          type="file"
          multiple
          accept={acceptAttribute(policy, FILE_KINDS)}
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            onAdd([...(e.target.files ?? [])]);
            e.target.value = '';
          }}
        />
        <p className="text-xs text-muted">
          {t('limits', {
            count: policy.maxFiles,
            size: formatBytes(policy.maxFileBytes, locale),
            video: Math.round((policy.maxDurationSeconds?.video ?? 0) / 60),
            audio: policy.maxDurationSeconds?.audio ?? 0,
          })}
        </p>
      </div>

      {rejected.length > 0 && (
        <ul role="alert" className="mt-3 space-y-1 text-sm text-danger">
          {rejected.map((item, i) => (
            <li key={`${item.file.name}-${i}`}>
              {sanitizeFileName(item.file.name)}: {t(`rejected.${item.code}`)}
            </li>
          ))}
        </ul>
      )}

      {files.length > 0 && (
        <ul className="mt-4 space-y-2">
          {files.map((meta) => (
            <li key={meta.key} className="flex items-center gap-3 rounded-xl border border-border bg-surface p-2 pr-3">
              <Thumbnail meta={meta} load={loadBlob} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{meta.name}</span>
                <span className="text-xs text-muted">{formatBytes(meta.size, locale)}</span>
              </span>
              <button
                type="button"
                onClick={() => onRemove(meta.key)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-danger"
                aria-label={t('remove', { name: meta.name })}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </FieldShell>
  );
}
