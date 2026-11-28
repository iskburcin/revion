import { connect, type Socket } from 'node:net';

/**
 * Minimal clamd client using the INSTREAM protocol:
 *   "zINSTREAM\0" → [uint32 BE length][chunk]… → [0,0,0,0] → "stream: OK\0" | "stream: <sig> FOUND\0"
 * Any error or unexpected reply is treated as NOT clean (fail closed).
 */
export type ScanVerdict = { clean: true } | { clean: false; reason: 'infected' | 'error'; signature?: string };

export interface VirusScanner {
  scan(data: Buffer): Promise<ScanVerdict>;
}

export type SocketFactory = (host: string, port: number) => Socket;

const CHUNK = 64 * 1024;

export function parseClamdReply(reply: string): ScanVerdict {
  const text = reply.replace(/\0/g, '').trim();
  if (text.endsWith('OK')) return { clean: true };
  const found = /:\s*(.+)\s+FOUND$/.exec(text);
  if (found) return { clean: false, reason: 'infected', signature: found[1] };
  return { clean: false, reason: 'error' };
}

export function encodeInstream(data: Buffer): Buffer[] {
  const frames: Buffer[] = [Buffer.from('zINSTREAM\0')];
  for (let offset = 0; offset < data.length; offset += CHUNK) {
    const chunk = data.subarray(offset, offset + CHUNK);
    const size = Buffer.alloc(4);
    size.writeUInt32BE(chunk.length);
    frames.push(size, chunk);
  }
  frames.push(Buffer.alloc(4));
  return frames;
}

export class ClamdScanner implements VirusScanner {
  constructor(
    private readonly host: string,
    private readonly port: number,
    private readonly timeoutMs = 30_000,
    private readonly socketFactory: SocketFactory = (h, p) => connect(p, h),
  ) {}

  scan(data: Buffer): Promise<ScanVerdict> {
    return new Promise((resolve) => {
      const socket = this.socketFactory(this.host, this.port);
      let reply = '';
      let settled = false;
      const finish = (verdict: ScanVerdict) => {
        if (settled) return;
        settled = true;
        socket.destroy();
        resolve(verdict);
      };
      socket.setTimeout(this.timeoutMs, () => finish({ clean: false, reason: 'error' }));
      socket.on('error', () => finish({ clean: false, reason: 'error' }));
      socket.on('data', (chunk) => {
        reply += chunk.toString('utf8');
        if (reply.includes('\0')) finish(parseClamdReply(reply));
      });
      socket.on('end', () => finish(parseClamdReply(reply)));
      socket.on('connect', () => {
        for (const frame of encodeInstream(data)) socket.write(frame);
      });
    });
  }
}
