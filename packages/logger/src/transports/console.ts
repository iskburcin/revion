import type { LogRecord, LogTransport } from '../types';

/**
 * Writes records to the console.
 * Node: one JSON line per record (ready for Docker log drivers / Loki).
 * Browser: readable message + context object.
 */
export function createConsoleTransport(): LogTransport {
  const isBrowser = typeof window !== 'undefined';
  return {
    write(record: LogRecord) {
      const method = record.level;
      if (isBrowser) {
        console[method](`[${record.module}] ${record.msg}`, {
          ...record.context,
          ...(record.err ? { err: record.err } : {}),
        });
        return;
      }
      console[method](JSON.stringify(record));
    },
  };
}
