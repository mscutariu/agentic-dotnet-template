#!/usr/bin/env node
// Rename the template's "Starter" solution to your product name. Run once after creating a repo from the template.
// Usage: node tools/rename.mjs <PascalCaseName>     e.g. node tools/rename.mjs Contoso
import { readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const name = process.argv[2];
if (!name || !/^[A-Z][A-Za-z0-9]*$/.test(name)) {
  console.error('Usage: node tools/rename.mjs <PascalCaseName>');
  process.exit(1);
}
const root = join(import.meta.dirname, '..');
const skip = new Set(['.git', 'node_modules', 'bin', 'obj', 'dist', '.angular']);
const textExt = /\.(cs|csproj|slnx|props|json|md|mjs|ts|html|css|yml|yaml|editorconfig)$/;

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (skip.has(entry)) continue;
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p);
    else if (textExt.test(entry) && entry !== 'package-lock.json' && entry !== 'rename.mjs') {
      const s = readFileSync(p, 'utf8');
      if (s.includes('Starter')) writeFileSync(p, s.replaceAll('Starter', name));
    }
  }
  for (const entry of readdirSync(dir)) {
    if (skip.has(entry) || !entry.includes('Starter')) continue;
    renameSync(join(dir, entry), join(dir, entry.replaceAll('Starter', name)));
  }
}
walk(root);
spawnSync('dotnet', ['format'], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' }); // re-sort usings
spawnSync('node', ['tools/sync-agent-config.mjs'], { cwd: root, stdio: 'inherit' });
console.log(`Renamed Starter -> ${name}. Next: dotnet build && dotnet test, then edit AGENTS.md "Product".`);
