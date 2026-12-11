'use client';

import type { DurationProbe, FileCategory } from '@revion/storage';
import { createAppLogger } from './logger';

const log = createAppLogger('media-duration');
const TIMEOUT_MS = 5000;

/**
 * Browser adapter for the storage `DurationProbe` port: reads a recording's length from
 * its metadata with a detached <video>/<audio> element (nothing is played or uploaded).
 * Returns null when the browser cannot decode the container (e.g. MOV in Firefox), so the
 * limit is a guide, not a hard gate (S30, ADR-0018).
 */
export const probeMediaDuration: DurationProbe<File> = (file: File, category: FileCategory) => {
  if ((category !== 'video' && category !== 'audio') || typeof document === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const element = document.createElement(category);
    const url = URL.createObjectURL(file);
    let settled = false;
    const finish = (seconds: number | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      element.removeAttribute('src');
      element.load();
      URL.revokeObjectURL(url);
      resolve(seconds !== null && Number.isFinite(seconds) ? seconds : null);
    };
    const timer = setTimeout(() => {
      log.info('duration probe timed out', { category });
      finish(null);
    }, TIMEOUT_MS);
    element.preload = 'metadata';
    element.muted = true;
    element.onloadedmetadata = () => finish(element.duration);
    element.onerror = () => finish(null);
    element.src = url;
  });
};
