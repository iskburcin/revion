import type { LogRecord, LogTransport } from '../types';

export interface MemoryTransport extends LogTransport {
  readonly records: readonly LogRecord[];
  clear(): void;
}

/** Keeps the most recent records in memory — used by tests and diagnostics. */
export function createMemoryTransport(limit = 500): MemoryTransport {
  const records: LogRecord[] = [];
  return {
    get records() {
      return records;
    },
    write(record) {
      records.push(record);
      if (records.length > limit) records.shift();
    },
    clear() {
      records.length = 0;
    },
  };
}
