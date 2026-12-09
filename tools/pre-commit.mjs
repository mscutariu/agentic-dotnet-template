#!/usr/bin/env node
// Gate G3: fast checks on staged changes. Full build/test runs in CI (G4).
import { spawnSync } from 'node:child_process';

const run = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8', shell: process.platform === 'win32' });
const staged = run('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR']).stdout.split('\n').filter(Boolean);
const errors = [];

const forbidden = staged.filter((f) => /(^|\/)(CLAUDE\.local\.md|\.env(\..*)?|settings\.local\.json|secrets\.json)$|\.(pfx|pem|key)$/.test(f));
if (forbidden.length) errors.push(`Never commit local or secret files: ${forbidden.join(', ')}`);

const sync = run('node', ['tools/sync-agent-config.mjs', '--check']);
if (sync.status !== 0) errors.push(`Agent config out of sync:\n${sync.stderr.trim()}`);

if (staged.some((f) => f.endsWith('.cs'))) {
  const fmt = run('dotnet', ['format', '--verify-no-changes', '--include', ...staged.filter((f) => f.endsWith('.cs'))]);
  if (fmt.status !== 0) errors.push('dotnet format found issues. Run: dotnet format');
}

const gitleaks = run('gitleaks', ['version']);
if (gitleaks.status === 0) {
  const scan = run('gitleaks', ['git', '--staged', '--no-banner', '--redact']);
  if (scan.status !== 0) errors.push(`gitleaks found possible secrets:\n${scan.stdout}${scan.stderr}`);
} else {
  console.warn('pre-commit: gitleaks not installed; secret scan skipped locally (CI still runs it).');
}

if (errors.length) {
  console.error(`pre-commit blocked:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
