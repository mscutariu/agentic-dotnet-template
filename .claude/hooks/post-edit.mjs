#!/usr/bin/env node
// PostToolUse hook for Edit|Write|MultiEdit.
// .cs           -> dotnet format (this file only) + dotnet build of the owning project. Errors -> exit 2 (fed back to Claude).
// client .ts/.html -> eslint --fix on the file. Errors -> exit 2.
// Trade-off: adds a few seconds per C# edit; buys a compile/analyzer check on every change.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';

const input = JSON.parse(await new Promise((r) => { let d = ''; process.stdin.on('data', (c) => (d += c)); process.stdin.on('end', () => r(d || '{}')); }));
const filePath = input.tool_input?.file_path;
if (!filePath || !existsSync(filePath)) process.exit(0);

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
const rel = relative(projectDir, filePath).split(sep).join('/');
const run = (cmd, args, cwd) => spawnSync(cmd, args, { cwd, encoding: 'utf8', shell: process.platform === 'win32' });

function fail(title, output) {
  const lines = [...new Set(output.split('\n').filter((l) => /error|warning/i.test(l)))].slice(0, 30);
  process.stderr.write(`${title}\n${(lines.length ? lines : output.split('\n').slice(-30)).join('\n')}\n`);
  process.exit(2);
}

function owningProject(file) {
  for (let dir = dirname(file); dir.startsWith(projectDir); dir = dirname(dir)) {
    const proj = readdirSync(dir).find((f) => f.endsWith('.csproj'));
    if (proj) return join(dir, proj);
    if (dir === dirname(dir)) break;
  }
  return null;
}

if (rel.endsWith('.cs') && !/(^|\/)Migrations\//.test(rel)) {
  const project = owningProject(filePath);
  if (!project) process.exit(0);
  run('dotnet', ['format', project, '--include', filePath, '--no-restore'], projectDir);
  const build = run('dotnet', ['build', project, '--no-restore', '-nologo', '-v', 'q', '-clp:NoSummary'], projectDir);
  if (build.status !== 0) fail(`dotnet build failed after editing ${rel}. Fix before continuing:`, build.stdout + build.stderr);
} else if (/^client\/src\/.*\.(ts|html)$/.test(rel)) {
  const clientDir = join(projectDir, 'client');
  if (!existsSync(join(clientDir, 'node_modules'))) process.exit(0);
  const lint = run('npx', ['eslint', '--fix', relative(clientDir, filePath)], clientDir);
  if (lint.status !== 0) fail(`eslint failed for ${rel}. Fix before continuing:`, lint.stdout + lint.stderr);
}
process.exit(0);
