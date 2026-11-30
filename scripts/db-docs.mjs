#!/usr/bin/env node
/**
 * Generates a Markdown reference of the LIVE PostgreSQL schema (tables, columns,
 * types, nullability, defaults, primary/foreign keys, indexes, enums) from the
 * local Docker stack, so the docs always match what Payload actually created.
 *
 *   node scripts/db-docs.mjs [outFile]
 *   default out: docs/private/developer/database-schema.generated.md (gitignored)
 *
 * Requires the stack to be running (`pnpm dev` or `pnpm infra:up`).
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2] ?? join(root, 'docs', 'private', 'developer', 'database-schema.generated.md');
const container = process.env.PG_CONTAINER ?? 'revion-postgres-1';
const db = process.env.PG_DB ?? 'revion';
const user = process.env.PG_USER ?? 'revion';

function query(sql) {
  const res = spawnSync('docker', ['exec', container, 'psql', '-U', user, '-d', db, '-At', '-F', '\t', '-c', sql], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (res.status !== 0) {
    console.error(res.stderr || 'psql failed — is the stack running? (pnpm infra:up)');
    process.exit(1);
  }
  return res.stdout
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => line.split('\t'));
}

const tables = query(`
  select c.relname, coalesce(obj_description(c.oid), ''), c.reltuples::bigint
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r','p') order by c.relname`);

const columns = query(`
  select table_name, column_name, coalesce(udt_name, data_type), is_nullable, coalesce(column_default, '')
  from information_schema.columns where table_schema = 'public'
  order by table_name, ordinal_position`);

const pks = query(`
  select tc.table_name, kcu.column_name from information_schema.table_constraints tc
  join information_schema.key_column_usage kcu on tc.constraint_name = kcu.constraint_name and tc.table_schema = kcu.table_schema
  where tc.table_schema = 'public' and tc.constraint_type = 'PRIMARY KEY'`);

const fks = query(`
  select con.conrelid::regclass::text, a.attname, con.confrelid::regclass::text, af.attname,
         case con.confdeltype when 'c' then 'CASCADE' when 'n' then 'SET NULL' when 'r' then 'RESTRICT' when 'd' then 'SET DEFAULT' else 'NO ACTION' end
  from pg_constraint con
  join pg_attribute a on a.attrelid = con.conrelid and a.attnum = any(con.conkey)
  join pg_attribute af on af.attrelid = con.confrelid and af.attnum = any(con.confkey)
  where con.contype = 'f' and con.connamespace = 'public'::regnamespace`);

const indexes = query(`
  select tablename, indexname, indexdef from pg_indexes where schemaname = 'public' order by tablename, indexname`);

const enums = query(`
  select t.typname, string_agg(e.enumlabel, ', ' order by e.enumsortorder)
  from pg_type t join pg_enum e on e.enumtypid = t.oid group by t.typname order by t.typname`);

const pkSet = new Set(pks.map(([t, c]) => `${t}.${c}`));
const fkMap = new Map(fks.map(([t, c, rt, rc, del]) => [`${t}.${c}`, `→ ${rt}.${rc} (ON DELETE ${del})`]));
const enumMap = new Map(enums.map(([name, values]) => [name, values]));

/** Groups Payload's physical tables under the collection they belong to. */
function groupOf(table) {
  if (table.startsWith('payload_')) return 'Payload internals';
  return table.replace(/(_locales|_rels|_versions.*|_v|_.*_order|_roles|_tags|_doors|_features|_problems|_solutions|_process|_social)$/, '').replace(/^_/, '');
}

const now = new Date().toISOString();
let md = `# Database schema (generated)\n\n> Generated ${now} from \`${db}\` by \`scripts/db-docs.mjs\`. **Do not edit by hand**, regenerate after every schema change.\n> Payload creates these tables from the collections in \`apps/cms/src/collections\`. Production applies them through migrations (\`apps/cms/src/migrations\`).\n\n`;
md += `**${tables.length} tables · ${enums.length} enum types · ${indexes.length} indexes · ${fks.length} foreign keys**\n\n`;

md += '## Table index\n\n| Table | Group | Approx. rows |\n|---|---|---|\n';
for (const [name, , rows] of tables) md += `| [\`${name}\`](#${name.replace(/_/g, '-')}) | ${groupOf(name)} | ${Math.max(0, Number(rows))} |\n`;

md += '\n## Enum types\n\n| Enum | Values |\n|---|---|\n';
for (const [name, values] of enums) md += `| \`${name}\` | ${values} |\n`;

for (const [name, comment] of tables) {
  md += `\n## ${name}\n\n`;
  if (comment) md += `${comment}\n\n`;
  md += '| Column | Type | Null | Default | Key / reference |\n|---|---|---|---|---|\n';
  for (const [t, col, type, nullable, def] of columns.filter((c) => c[0] === name)) {
    const key = [pkSet.has(`${t}.${col}`) ? '**PK**' : '', fkMap.get(`${t}.${col}`) ?? ''].filter(Boolean).join(' ');
    const typeLabel = enumMap.has(type) ? `${type} (enum)` : type;
    md += `| \`${col}\` | ${typeLabel} | ${nullable === 'YES' ? 'yes' : 'no'} | ${def ? `\`${def.replace(/\|/g, '\\|')}\`` : ''} | ${key} |\n`;
  }
  const idx = indexes.filter((i) => i[0] === name);
  if (idx.length) {
    md += '\n<details><summary>Indexes</summary>\n\n';
    for (const [, iname, def] of idx) md += `- \`${iname}\`: \`${def}\`\n`;
    md += '\n</details>\n';
  }
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, md);
console.log(`[db-docs] ${tables.length} tables → ${out}`);
