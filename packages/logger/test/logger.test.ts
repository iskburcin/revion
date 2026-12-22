import { describe, expect, it, vi } from 'vitest';
import { maskString } from '../src/redact';
import {
  createConsoleTransport,
  createCorrelationId,
  createLogger,
  createMemoryTransport,
  defaultLevel,
  isLogLevel,
  REDACTED,
  serializeError,
  type LogLevel,
} from '../src';

const fixedNow = () => new Date('2026-01-01T00:00:00.000Z');

function setup(level: LogLevel = 'debug') {
  const memory = createMemoryTransport();
  const logger = createLogger({ module: 'test', level, transports: [memory], now: fixedNow });
  return { memory, logger };
}

describe('createLogger', () => {
  it('writes structured records with module, level and time', () => {
    const { memory, logger } = setup();
    logger.info('form submitted', { door: 'homeowners' });
    expect(memory.records).toEqual([
      {
        time: '2026-01-01T00:00:00.000Z',
        level: 'info',
        module: 'test',
        msg: 'form submitted',
        context: { door: 'homeowners' },
      },
    ]);
  });

  it('filters records below the configured level', () => {
    const { memory, logger } = setup('warn');
    logger.debug('a');
    logger.info('b');
    logger.warn('c');
    logger.error('d');
    expect(memory.records.map((r) => r.level)).toEqual(['warn', 'error']);
  });

  it('redacts PII keys at any depth and masks e-mails/phones in strings', () => {
    const { memory, logger } = setup();
    logger.info('lead from ali@example.com / 0532 123 45 67', {
      contact: { email: 'ali@example.com', Phone_Number: '05321234567', city: 'İstanbul' },
      notes: 'call me',
      comment: 'reach me at 0532-123-45-67',
    });
    const [record] = memory.records;
    expect(record?.msg).toBe('lead from [EMAIL] / [PHONE]');
    expect(record?.context).toEqual({
      contact: { email: REDACTED, Phone_Number: REDACTED, city: 'İstanbul' },
      notes: REDACTED,
      comment: 'reach me at [PHONE]',
    });
  });

  it('supports extra redaction keys', () => {
    const memory = createMemoryTransport();
    const logger = createLogger({
      module: 'm',
      level: 'debug',
      transports: [memory],
      redactKeys: ['iban'],
    });
    logger.info('x', { iban: 'TR00', ok: 1 });
    expect(memory.records[0]?.context).toEqual({ iban: REDACTED, ok: 1 });
  });

  it('handles circular structures and deep nesting', () => {
    const { memory, logger } = setup();
    const circular: Record<string, unknown> = { a: 1 };
    circular.self = circular;
    const deep = { l1: { l2: { l3: { l4: { l5: { l6: { l7: 1 } } } } } } };
    logger.info('x', { circular, deep, list: [{ email: 'a@b.co' }] });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ctx = memory.records[0]?.context as Record<string, any>;
    expect(ctx.circular.self).toBe('[Circular]');
    expect(ctx.deep.l1.l2.l3.l4.l5).toBe('[MaxDepth]');
    expect(ctx.list).toEqual([{ email: REDACTED }]);
  });

  it('child loggers inherit bindings', () => {
    const { memory, logger } = setup();
    logger.child({ correlationId: 'abc' }).child({ step: 2 }).warn('slow');
    expect(memory.records[0]?.context).toEqual({ correlationId: 'abc', step: 2 });
  });

  it('serialises errors passed as err', () => {
    const { memory, logger } = setup();
    const err = Object.assign(new Error('boom for x@y.com'), { code: 'E_TEST' });
    logger.error('failed', { err, attempt: 1 });
    const record = memory.records[0];
    expect(record?.err).toMatchObject({
      name: 'Error',
      message: 'boom for [EMAIL]',
      code: 'E_TEST',
    });
    expect(record?.context).toEqual({ attempt: 1 });
  });

  it('never throws when a transport fails', () => {
    const logger = createLogger({
      module: 'm',
      level: 'debug',
      transports: [
        {
          write: () => {
            throw new Error('down');
          },
        },
      ],
    });
    expect(() => logger.info('x')).not.toThrow();
  });
});

describe('helpers', () => {
  it('maskString hides reset / invite tokens in links', () => {
    expect(maskString('open https://cms.example/admin/reset/AbC_12-x9 now')).toBe(
      'open https://cms.example/admin/reset/[TOKEN] now',
    );
  });

  it('serializeError keeps personal data out of the message and the stack', () => {
    const err = new Error('Failed query: insert into "leads" values ($1, $2)\nparams: Ayşe Yılmaz,0532 123 45 67');
    const out = JSON.stringify(serializeError(err));
    expect(out).toContain('Failed query');
    expect(out).toContain('logger.test');
    expect(out).not.toMatch(/Ayşe|0532/);
    const other = serializeError(new Error('no user ayse@example.com'));
    expect(JSON.stringify(other)).not.toContain('ayse@example.com');
  });

  it('serializeError handles non-errors', () => {
    expect(serializeError('nope')).toEqual({ name: 'NonError', message: 'nope' });
  });

  it('isLogLevel validates', () => {
    expect(isLogLevel('info')).toBe(true);
    expect(isLogLevel('verbose')).toBe(false);
  });

  it('defaultLevel reads env', () => {
    vi.stubEnv('LOG_LEVEL', 'error');
    expect(defaultLevel()).toBe('error');
    vi.stubEnv('LOG_LEVEL', '');
    vi.stubEnv('NODE_ENV', 'production');
    expect(defaultLevel()).toBe('warn');
    vi.stubEnv('NODE_ENV', 'test');
    expect(defaultLevel()).toBe('debug');
    vi.unstubAllEnvs();
  });

  it('createCorrelationId returns unique ids', () => {
    expect(createCorrelationId()).not.toBe(createCorrelationId());
  });

  it('memory transport respects its limit and can be cleared', () => {
    const memory = createMemoryTransport(2);
    const logger = createLogger({ module: 'm', level: 'debug', transports: [memory] });
    logger.info('1');
    logger.info('2');
    logger.info('3');
    expect(memory.records.map((r) => r.msg)).toEqual(['2', '3']);
    memory.clear();
    expect(memory.records).toHaveLength(0);
  });

  it('console transport writes JSON lines in node', () => {
    const spy = vi.spyOn(console, 'info').mockImplementation(() => {});
    createLogger({ module: 'm', level: 'debug', transports: [createConsoleTransport()] }).info(
      'hi',
    );
    expect(JSON.parse(spy.mock.calls[0]?.[0] as string)).toMatchObject({ module: 'm', msg: 'hi' });
    spy.mockRestore();
  });
});
