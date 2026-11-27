import { createRedactor, maskString } from './redact';
import { serializeError } from './serialize-error';
import { createConsoleTransport } from './transports/console';
import {
  LOG_LEVELS,
  type LogContext,
  type Logger,
  type LoggerOptions,
  type LogLevel,
  type LogRecord,
} from './types';

const rank = (level: LogLevel): number => LOG_LEVELS.indexOf(level);

export function isLogLevel(value: unknown): value is LogLevel {
  return typeof value === 'string' && (LOG_LEVELS as readonly string[]).includes(value);
}

/** Resolves the default level from env (`NEXT_PUBLIC_LOG_LEVEL` / `LOG_LEVEL`). */
export function defaultLevel(): LogLevel {
  const env: Record<string, string | undefined> =
    typeof process !== 'undefined' ? process.env : {};
  const fromEnv = env.NEXT_PUBLIC_LOG_LEVEL || env.LOG_LEVEL;
  if (isLogLevel(fromEnv)) return fromEnv;
  return env.NODE_ENV === 'production' ? 'warn' : 'debug';
}

export function createLogger(options: LoggerOptions): Logger {
  const level = options.level ?? defaultLevel();
  const transports = options.transports ?? [createConsoleTransport()];
  const redact = createRedactor(options.redactKeys);
  const now = options.now ?? (() => new Date());
  const bindings = options.bindings ?? {};

  const emit = (recordLevel: LogLevel, msg: string, context: LogContext = {}) => {
    if (rank(recordLevel) < rank(level)) return;
    const { err, ...rest } = context as LogContext & { err?: unknown };
    const record: LogRecord = {
      time: now().toISOString(),
      level: recordLevel,
      module: options.module,
      msg: maskString(msg),
      context: redact({ ...bindings, ...rest }),
      ...(err !== undefined ? { err: serializeError(err) } : {}),
    };
    for (const transport of transports) {
      try {
        transport.write(record);
      } catch {
        // A broken transport must never break the application.
      }
    }
  };

  return {
    level,
    debug: (msg, context) => emit('debug', msg, context),
    info: (msg, context) => emit('info', msg, context),
    warn: (msg, context) => emit('warn', msg, context),
    error: (msg, context) => emit('error', msg, context),
    child: (extra) =>
      createLogger({ ...options, level, transports, bindings: { ...bindings, ...extra } }),
  };
}
