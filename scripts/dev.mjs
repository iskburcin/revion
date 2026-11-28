#!/usr/bin/env node
/**
 * One command for local development (cross-platform: Windows/macOS/Linux).
 *
 *   pnpm dev            → Docker infra (postgres, redis, minio, mailpit, clamav) + web & cms on the host (hot reload)
 *   pnpm dev:docker     → everything in containers (web + cms images too)
 *   pnpm infra:up|down|reset|logs
 *
 * Steps: check Docker → create apps/cms/.env with random secrets if missing →
 * start infra and wait for healthchecks → create buckets → run the apps.
 */
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const compose = ['compose', '-f', join(root, 'infra', 'docker-compose.yml')];
const CORE = ['postgres', 'redis', 'minio', 'mailpit'];
const isWin = process.platform === 'win32';

const log = (msg) => console.log(`\x1b[36m[revion]\x1b[0m ${msg}`);
const fail = (msg) => {
  console.error(`\x1b[31m[revion]\x1b[0m ${msg}`);
  process.exit(1);
};

function run(cmd, args, opts = {}) {
  const result = spawnSync(cmd, args, { stdio: 'inherit', cwd: root, shell: isWin, ...opts });
  if (result.status !== 0) fail(`"${cmd} ${args.join(' ')}" failed (exit ${result.status}).`);
}

function ensureDocker() {
  const probe = spawnSync('docker', ['info', '--format', '{{.ServerVersion}}'], { encoding: 'utf8', shell: isWin });
  if (probe.status !== 0) fail('Docker is not running. Start Docker Desktop and try again.');
  log(`Docker ${probe.stdout.trim()} OK`);
}

/** Creates apps/cms/.env from .env.example, replacing placeholder secrets with random values. */
export function ensureCmsEnv(cmsDir = join(root, 'apps', 'cms')) {
  const target = join(cmsDir, '.env');
  if (existsSync(target)) return false;
  copyFileSync(join(cmsDir, '.env.example'), target);
  const content = readFileSync(target, 'utf8')
    .replace('PAYLOAD_SECRET=change-me', `PAYLOAD_SECRET=${randomBytes(32).toString('hex')}`)
    .replace('LEAD_ENCRYPTION_KEY=change-me', `LEAD_ENCRYPTION_KEY=${randomBytes(32).toString('hex')}`)
    .replace('LEAD_HMAC_KEY=change-me', `LEAD_HMAC_KEY=${randomBytes(32).toString('hex')}`);
  writeFileSync(target, content);
  log('Created apps/cms/.env with fresh random secrets (never commit it).');
  return true;
}

function infraUp() {
  log(`Starting infra: ${CORE.join(', ')} …`);
  run('docker', [...compose, 'up', '-d', '--wait', ...CORE]);
  run('docker', [...compose, 'run', '--rm', 'minio-init']);
  // ClamAV downloads virus signatures on first start (~1-2 min); don't block on it.
  run('docker', [...compose, 'up', '-d', 'clamav']);
  log('Infra ready → Postgres :5432 · MinIO console http://localhost:9001 · Mailpit http://localhost:8026 · ClamAV :3310');
}

function runApps() {
  log('Starting web (http://localhost:3500/tr/) and admin (http://localhost:3501/admin) …');
  const child = spawn('pnpm', ['turbo', 'run', 'dev', '--filter=@revion/web', '--filter=@revion/cms'], {
    stdio: 'inherit',
    cwd: root,
    shell: isWin,
  });
  const stop = () => child.kill('SIGINT');
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
  child.on('exit', (code) => {
    log('Apps stopped. Infra keeps running — "pnpm infra:down" to stop it.');
    process.exit(code ?? 0);
  });
}

const command = process.argv[2] ?? 'dev';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  switch (command) {
    case 'dev':
      ensureDocker();
      ensureCmsEnv();
      infraUp();
      runApps();
      break;
    case 'docker':
      ensureDocker();
      ensureCmsEnv();
      log('Building and starting the full stack in containers …');
      run('docker', [...compose, '--profile', 'apps', 'up', '--build']);
      break;
    case 'up':
      ensureDocker();
      ensureCmsEnv();
      infraUp();
      break;
    case 'down':
      run('docker', [...compose, '--profile', 'apps', 'down']);
      break;
    case 'reset':
      run('docker', [...compose, '--profile', 'apps', 'down', '-v']);
      log('All containers and volumes removed.');
      break;
    case 'logs':
      run('docker', [...compose, 'logs', '-f', '--tail', '100']);
      break;
    default:
      fail(`Unknown command "${command}". Use: dev | docker | up | down | reset | logs`);
  }
}
