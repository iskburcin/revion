/**
 * Brand guard (docs/brand/zarf-akustik.md §3, ADR-0019): user-facing sources must
 * not show the old brand name, the banned word "Mühendislik" (any form) or
 * absolute performance promises. Scans source files directly so CMS seed data,
 * admin labels and public assets are covered too, not only rendered pages.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..', '..');

const SCANNED = [
  'apps/web/messages',
  'apps/web/src',
  'apps/web/public',
  'packages/content/src',
  'packages/schemas/src',
  'apps/cms/src',
];
const SKIPPED_DIRS = new Set(['node_modules', 'migrations', '.next', 'out']);
const EXTENSIONS = /\.(ts|tsx|json|js|svg|webmanifest|scss|css|html)$/;

/**
 * Lines allowed to mention the old name: pre-rebrand storage clean-up and the
 * old social accounts (kept until ZARF accounts exist, handles not displayed).
 */
const LEGACY_ALLOWED: Record<string, RegExp> = {
  'apps/web/src/components/pwa/service-worker.tsx': /legacy `revion` IndexedDB/,
  'apps/web/src/lib/offline/legacy-cleanup.ts': /LEGACY_DB_NAME = 'revion'|database `revion`|`revion:` key|`revion` IndexedDB/,
  'apps/web/src/lib/offline/persistence-policy.ts': /LEGACY_OPT_OUT_KEY|revion:drafts-opt-out/,
  'apps/web/public/sw.js': /startsWith\('revion-'\)/,
  'packages/content/src/site.ts': /revion\.(yapiakustigi|akustik|sesizolasyonu|\*)/,
  'apps/web/src/app/[locale]/iletisim/page.tsx': /@revion\.\*/,
};

/** Affirmative absolute claims (questions and explicit negations are fine). */
const ABSOLUTE_CLAIM =
  /sesi tamamen keser|gürültüyü yok eder|%100 ses|100 ?% (sound|noise)|kesin sonuç garanti|her koşulda sıfır ses|garantili (ses|sessizlik|sonuç)|guaranteed (silence|result)/i;
const NEGATION = /etmeyiz|verilmez|vaat etm|do not promise|cannot be promised|mi\?|\?['"]/i;

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (SKIPPED_DIRS.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (EXTENSIONS.test(name)) out.push(full);
  }
  return out;
}

interface Hit {
  file: string;
  line: number;
  text: string;
}

function scan(test: (line: string, file: string) => boolean): Hit[] {
  const hits: Hit[] = [];
  for (const dir of SCANNED) {
    for (const full of walk(join(ROOT, dir))) {
      const file = relative(ROOT, full).split(sep).join('/');
      readFileSync(full, 'utf8')
        .split('\n')
        .forEach((text, i) => {
          if (test(text, file)) hits.push({ file, line: i + 1, text: text.trim().slice(0, 140) });
        });
    }
  }
  return hits;
}

describe('brand guard (ZARF Akustik)', () => {
  it('never shows the old brand name', () => {
    const hits = scan((line, file) => /revion/i.test(line) && !LEGACY_ALLOWED[file]?.test(line));
    expect(hits).toEqual([]);
  });

  it('never uses the banned word "Mühendislik" (or "mühendis" forms)', () => {
    expect(scan((line) => /mühendis/i.test(line))).toEqual([]);
  });

  it('has no "engineer(s)/engineering" wording in English copy', () => {
    const en = JSON.stringify(Object.values(flatten(JSON.parse(readFileSync(join(ROOT, 'apps/web/messages/en.json'), 'utf8')))));
    expect(en).not.toMatch(/\bengineer(s|ing)?\b/i);
  });

  it('names no accreditation body outside the content flag (brand doc §3, ADR-0021)', () => {
    // ZARF is not accredited; a partner lab is shown only via `trust.turkakPartner` once verified.
    // The knowledge centre may state the neutral fact of who accredits labs in Türkiye.
    const NEUTRAL_FACT = /akreditasyonu TÜRKAK verir|accreditation is granted by TÜRKAK/g;
    // The one flag-gated string, `home.hero.partner` (rendered only when `trust.turkakPartner`
    // is set, ADR-0022): messages are checked by key path below, not line by line.
    const NAMED = /T[ÜU]RKAK|Türkak/;
    const isMessages = (file: string) => file.startsWith('apps/web/messages/');
    const hits = scan(
      (line, file) => file !== 'packages/schemas/src/content-flags.ts' && !isMessages(file) && NAMED.test(line.replace(NEUTRAL_FACT, '')),
    );
    expect(hits).toEqual([]);
    for (const locale of ['tr', 'en']) {
      const strings = flatten(JSON.parse(readFileSync(join(ROOT, `apps/web/messages/${locale}.json`), 'utf8')));
      const named = Object.entries(strings)
        .filter(([key, value]) => key !== 'home.hero.partner' && NAMED.test(String(value).replace(NEUTRAL_FACT, '')))
        .map(([key]) => `${locale}:${key}`);
      expect(named).toEqual([]);
    }
  });

  it('makes no absolute performance promises', () => {
    expect(scan((line) => ABSOLUTE_CLAIM.test(line) && !NEGATION.test(line))).toEqual([]);
  });

  it('claims no unconfirmed fee terms or own instruments (owner decision pending)', () => {
    const UNCONFIRMED = /ücretsiz (ön|online)|ön analiz ücretsiz|free (online )?(pre-|initial assessment)|teklife mahsup|credited against the offer|1\. sınıf cihazlarla (ölçüm|ölçüyoruz)|with class 1 instruments/i;
    // Turkish capitals (İ, I) only fold correctly with the tr locale.
    expect(scan((line) => UNCONFIRMED.test(line.toLocaleLowerCase('tr')))).toEqual([]);
  });
});

function flatten(value: unknown, out: Record<string, string> = {}, prefix = ''): Record<string, string> {
  if (typeof value === 'string') out[prefix] = value;
  else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) flatten(v, out, prefix ? `${prefix}.${k}` : k);
  return out;
}
