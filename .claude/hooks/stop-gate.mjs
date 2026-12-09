#!/usr/bin/env node
// Stop hook (Claude Code) / agentStop hook (Copilot, --copilot): the agent cannot finish its turn while gates are red.
// Runs only for areas with uncommitted changes, so a turn that touched nothing costs nothing.
//   C# / solution files changed -> dotnet build + dotnet test
//   client/ changed             -> npm run lint + npm test
// Claude Code: exit 2 + stderr sends Claude back to work. Copilot: {"decision":"block","reason":...}.
// Both tools stop blocking after 8 consecutive blocks (runaway guard).
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const raw = await new Promise((r) => { let d = ''; process.stdin.on('data', (c) => (d += c)); process.stdin.on('end', () => r(d || '{}')); });
let input = {};
try { input = JSON.parse(raw); } catch { /* no payload */ }
const copilot = process.argv.includes('--copilot');
const projectDir = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
const run = (cmd, args, cwd = projectDir) => spawnSync(cmd, args, { cwd, encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 32 * 1024 * 1024 });

const status = run('git', ['status', '--porcelain']);
if (status.status !== 0) process.exit(0);
const changed = status.stdout.split('\n').map((l) => l.slice(3).trim()).filter(Boolean);
const dotnetChanged = changed.some((f) => /\.(cs|csproj|props|slnx|json)$/.test(f) && !f.startsWith('client/'));
const clientChanged = changed.some((f) => f.startsWith('client/'));

const failures = [];
const tail = (r) => (r.stdout + r.stderr).split('\n').filter((l) => /error|fail|✗|×/i.test(l)).slice(0, 25).join('\n') || (r.stdout + r.stderr).split('\n').slice(-25).join('\n');

if (dotnetChanged) {
  const build = run('dotnet', ['build', '-nologo', '-v', 'q', '-clp:NoSummary']);
  if (build.status !== 0) failures.push(`dotnet build failed:\n${tail(build)}`);
  else {
    const test = run('dotnet', ['test', '--no-build']);
    if (test.status !== 0) failures.push(`dotnet test failed:\n${tail(test)}`);
  }
}
if (clientChanged && existsSync(join(projectDir, 'client', 'node_modules'))) {
  const clientDir = join(projectDir, 'client');
  const lint = run('npm', ['run', 'lint'], clientDir);
  if (lint.status !== 0) failures.push(`client lint failed:\n${tail(lint)}`);
  const test = run('npm', ['test', '--', '--watch=false'], clientDir);
  if (test.status !== 0) failures.push(`client tests failed:\n${tail(test)}`);
}

if (failures.length === 0) process.exit(0);
const reason = `Quality gate failed. Fix these before finishing (Definition of done in AGENTS.md):\n\n${failures.join('\n\n')}`;
if (copilot) {
  process.stdout.write(JSON.stringify({ decision: 'block', reason }));
  process.exit(0);
}
process.stderr.write(reason + '\n');
process.exit(2);
