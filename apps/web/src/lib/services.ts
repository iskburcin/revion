'use client';

import { InMemoryStorageProvider, type StorageProvider } from '@zarf/storage';
import { HttpLeadService } from './leads/http-lead-service';
import { buildSubmission, createReference, OnDeviceLeadService, type LeadService } from './leads/lead-service';
import { createAppLogger } from './logger';
import { getDb, isIndexedDbAvailable } from './offline/db';
import { IndexedDbDraftStore, MemoryDraftStore, type DraftStore } from './offline/draft-store';
import { IndexedDbStorageProvider } from './offline/indexeddb-storage-provider';

/**
 * Client-side composition root: the only place that picks concrete adapters.
 * With NEXT_PUBLIC_API_URL (local dev / production with backend) leads go to the
 * API; without it (GitHub Pages) the visitor gets a summary to send on WhatsApp.
 */
export interface ClientServices {
  readonly drafts: DraftStore;
  readonly files: StorageProvider;
  readonly leads: LeadService;
  readonly persistent: boolean;
}

const log = createAppLogger('services');
let services: ClientServices | undefined;

function memoryServices(): ClientServices {
  return {
    drafts: new MemoryDraftStore(),
    files: new InMemoryStorageProvider(),
    leads: {
      async submit(input) {
        buildSubmission(input, new Date());
        return { reference: createReference(), status: 'queued' };
      },
    },
    persistent: false,
  };
}

export function getClientServices(): ClientServices {
  // During prerendering there is no browser storage; use throwaway memory adapters.
  if (typeof window === 'undefined') return memoryServices();
  if (services) return services;
  if (!isIndexedDbAvailable()) {
    log.warn('IndexedDB unavailable; using in-memory storage');
    services = memoryServices();
    return services;
  }
  const drafts = new IndexedDbDraftStore(getDb);
  services = {
    drafts,
    files: new IndexedDbStorageProvider(getDb),
    leads: createLeadService(undefined, drafts),
    persistent: true,
  };
  return services;
}

/** Picks the lead adapter from build-time configuration. */
export function createLeadService(env: Record<string, string | undefined> = {
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_UPLOAD_ORIGINS: process.env.NEXT_PUBLIC_UPLOAD_ORIGINS,
}, drafts: Pick<DraftStore, 'remove'> = new IndexedDbDraftStore(getDb)): LeadService {
  const apiBaseUrl = env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');
  if (!apiBaseUrl) return new OnDeviceLeadService(() => drafts);
  const allowedUploadOrigins = (env.NEXT_PUBLIC_UPLOAD_ORIGINS ?? '').split(',').map((o) => o.trim()).filter(Boolean);
  log.info('lead api enabled');
  return new HttpLeadService({ apiBaseUrl, allowedUploadOrigins });
}

/** Test hook. */
export function setClientServices(next: ClientServices | undefined) {
  services = next;
}
