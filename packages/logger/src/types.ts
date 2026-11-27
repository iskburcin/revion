export const LOG_LEVELS = ['debug', 'info', 'warn', 'error'] as const;
export type LogLevel = (typeof LOG_LEVELS)[number];

export type LogContext = Readonly<Record<string, unknown>>;

export interface SerializedError {
  readonly name: string;
  readonly message: string;
  readonly code?: string;
  readonly stack?: string;
}

/** A fully-formed, already-redacted log entry handed to transports. */
export interface LogRecord {
  readonly time: string;
  readonly level: LogLevel;
  readonly module: string;
  readonly msg: string;
  readonly context: LogContext;
  readonly err?: SerializedError;
}

/** Port: where log records go (console, memory, HTTP …). */
export interface LogTransport {
  write(record: LogRecord): void;
}

export interface Logger {
  readonly level: LogLevel;
  debug(msg: string, context?: LogContext): void;
  info(msg: string, context?: LogContext): void;
  warn(msg: string, context?: LogContext): void;
  error(msg: string, context?: LogContext & { err?: unknown }): void;
  /** Returns a logger that adds `bindings` to every record (e.g. a correlationId). */
  child(bindings: LogContext): Logger;
}

export interface LoggerOptions {
  readonly module: string;
  readonly level?: LogLevel;
  readonly transports?: readonly LogTransport[];
  readonly bindings?: LogContext;
  /** Extra keys to redact on top of the default PII list. */
  readonly redactKeys?: readonly string[];
  readonly now?: () => Date;
}
