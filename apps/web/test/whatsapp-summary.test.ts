import { describe, expect, it } from 'vitest';
import { singleLine, whatsappSummaryText } from '@/lib/leads/whatsapp-summary';

describe('whatsappSummaryText (ADR-0023)', () => {
  it('writes one line per answer with optional closing lines', () => {
    const text = whatsappSummaryText({
      greeting: 'Merhaba',
      referenceLine: 'Referans: ZA-1',
      projectTypeLine: 'Proje türü: Yapı',
      lines: [{ fieldId: 'city', label: 'İl / ilçe', value: 'Bursa' }],
      closing: ['Fotoğrafları gönderebilirim.'],
    });
    expect(text.split('\n')).toEqual(['Merhaba', '', 'Referans: ZA-1', 'Proje türü: Yapı', 'İl / ilçe: Bursa', '', 'Fotoğrafları gönderebilirim.']);
  });

  it('a value cannot inject lines or spoof rendering (newline, bidi, zero-width, control)', () => {
    expect(singleLine('Bursa\nAd: X')).toBe('Bursa Ad: X');
    expect(singleLine('Bur\u202Esa\u200B\u0007 ')).toBe('Bur sa');
    const text = whatsappSummaryText({ greeting: 'G', referenceLine: 'R', projectTypeLine: 'P', lines: [{ fieldId: 'city', label: 'İl', value: 'A\r\nTelefon: 1' }] });
    expect(text.split('\n')).toHaveLength(5);
  });
});
