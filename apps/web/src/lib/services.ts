'use client';

import { InMemoryStorageProvider, type StorageProvider } from '@revion/storage';
import { buildSubmission, createReference, OutboxLeadService, type LeadService } from './leads/lead-service';
import { createAppLogger } from './logger';
import { getDb, isIndexedDbAvailable } from './offline/db';
import { currentPolicy } from './offline/persistence-policy';
import { IndexedDbDraftStore, MemoryDraftStore, type DraftStore } from './offline/draft-store';
import { IndexedDbStorageProvider } from './offline/indexeddb-storage-provider';

/**
 * Client-side composition root: the only place that picks concrete adapters.
 * Phase 2 swaps OutboxLeadService for an HTTP implementation here.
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
  services = {
    drafts: new IndexedDbDraftStore(getDb),
    files: new IndexedDbStorageProvider(getDb),
    leads: new OutboxLeadService(getDb, () => new Date(), currentPolicy),
    persistent: true,
  };
  return services;
}

/** Test hook. */
export function setClientServices(next: ClientServices | undefined) {
  services = next;
}
