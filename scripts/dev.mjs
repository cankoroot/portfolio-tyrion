import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');

const rawArgs = process.argv.slice(2);
let useTurbo = false;
let hasBundlerFlag = false;
const passthroughArgs = [];

for (const arg of rawArgs) {
  if (arg === '--turbo' || arg === '--turbopack') {
    useTurbo = true;
    hasBundlerFlag = true;
    continue;
  }
  if (arg === '--webpack' || arg === '--custom-webpack') {
    hasBundlerFlag = true;
  }
  passthroughArgs.push(arg);
}

const nextBin = path.resolve(repoRoot, 'node_modules', 'next', 'dist', 'bin', 'next');
const nextArgs = [
  nextBin,
  'dev',
  ...(!useTurbo && !hasBundlerFlag ? ['--webpack'] : []),
  ...passthroughArgs,
];

const env = { ...process.env };
if (process.platform === 'win32') {
  const guardPath = path
    .resolve(repoRoot, 'scripts', 'win-rename-guard.cjs')
    .replace(/\\/g, '/');
  const requireFlag = guardPath.includes(' ')
    ? `--require="${guardPath}"`
    : `--require=${guardPath}`;
  const current = env.NODE_OPTIONS?.trim() ?? '';
  if (!current.includes('win-rename-guard.cjs')) {
    env.NODE_OPTIONS = current ? `${current} ${requireFlag}` : requireFlag;
  }
}

const child = spawn(process.execPath, nextArgs, {
  cwd: repoRoot,
  env,
  stdio: 'inherit',
  shell: false,
});

const forwardSignal = (signal) => {
  if (!child.killed && child.exitCode === null) {
    child.kill(signal);
  }
};

process.on('SIGINT', () => forwardSignal('SIGINT'));
process.on('SIGTERM', () => forwardSignal('SIGTERM'));

child.on('error', (err) => {
  process.stderr.write(`[dev] Failed to launch Next.js: ${err.message}\n`);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
