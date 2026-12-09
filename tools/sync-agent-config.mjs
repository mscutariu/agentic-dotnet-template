#!/usr/bin/env node
// One source of truth for agent configuration (FRAMEWORK.md, "Dual-agent setup").
// Generates every Copilot copy from the Claude Code / tool-neutral source:
//   AGENTS.md + docs/agents/copilot-additions.md -> .github/copilot-instructions.md   (VS 2026 Chat does not read AGENTS.md)
//   .claude/rules/*.md (paths:)                  -> .github/instructions/*.instructions.md (applyTo:)
//   .claude/agents/*.md                          -> .github/agents/*.agent.md (tool names mapped to Copilot aliases)
//   .mcp.json (mcpServers)                       -> .vscode/mcp.json (servers; read by VS 2026 and VS Code)
// Usage: node tools/sync-agent-config.mjs [--check]   (--check exits 1 if anything is stale; used in CI and pre-commit)
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

const root = join(import.meta.dirname, '..');
const check = process.argv.includes('--check');
const read = (p) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n');
const GEN = (src) => `<!-- GENERATED from ${src} by tools/sync-agent-config.mjs. Do not edit; edit the source and re-run. -->`;

const outputs = new Map(); // relative path -> content

function frontmatter(text, file) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing frontmatter`);
  return { head: m[1], body: m[2] };
}
const scalar = (head, key) => head.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1].trim();

// 1. Repo-wide Copilot instructions
outputs.set('.github/copilot-instructions.md',
  `${GEN('AGENTS.md + docs/agents/copilot-additions.md')}\n\n${read('AGENTS.md').trimEnd()}\n\n${read('docs/agents/copilot-additions.md').trimEnd()}\n`);

// 2. Path-scoped rules
for (const file of readdirSync(join(root, '.claude/rules')).filter((f) => f.endsWith('.md')).sort()) {
  const { head, body } = frontmatter(read(`.claude/rules/${file}`), file);
  const paths = [...head.matchAll(/^\s*-\s*"?([^"\n]+)"?\s*$/gm)].map((x) => x[1]);
  if (paths.length === 0) throw new Error(`${file}: frontmatter has no paths`);
  outputs.set(`.github/instructions/${basename(file, '.md')}.instructions.md`,
    `---\napplyTo: "${paths.join(',')}"\n---\n${GEN(`.claude/rules/${file}`)}\n${body}`);
}

// 3. Custom agents. Claude tool names -> Copilot aliases (docs.github.com/copilot/reference/custom-agents-configuration).
const toolMap = { Read: 'read', Grep: 'search', Glob: 'search', Edit: 'edit', Write: 'edit', MultiEdit: 'edit', NotebookEdit: 'edit', Bash: 'execute', WebFetch: 'web', WebSearch: 'web', Task: 'agent' };
for (const file of readdirSync(join(root, '.claude/agents')).filter((f) => f.endsWith('.md')).sort()) {
  const { head, body } = frontmatter(read(`.claude/agents/${file}`), file);
  const name = scalar(head, 'name') ?? basename(file, '.md');
  const description = scalar(head, 'description');
  const allowed = (scalar(head, 'tools') ?? '').split(',').map((t) => t.trim()).filter(Boolean);
  const denied = new Set((scalar(head, 'disallowedTools') ?? '').split(',').map((t) => t.trim()));
  const tools = [...new Set(allowed.filter((t) => !denied.has(t)).map((t) => toolMap[t]).filter(Boolean))];
  const restriction = /--tests-only/.test(head)
    ? '\n> Copilot note: Claude Code enforces "tests only" with a hook. In Copilot this is an instruction only: edit nothing outside `tests/**` and `*.spec.ts`.\n'
    : '';
  outputs.set(`.github/agents/${name}.agent.md`,
    `---\nname: ${name}\ndescription: ${JSON.stringify(description)}\ntools: ${JSON.stringify(tools)}\n---\n${GEN(`.claude/agents/${file}`)}\n${restriction}${body}`);
}

// 4. MCP servers for Copilot in VS 2026 / VS Code ("servers" key; Claude Code uses "mcpServers").
const mcp = JSON.parse(read('.mcp.json')).mcpServers ?? {};
const servers = Object.fromEntries(Object.entries(mcp).map(([k, v]) => [k, v.url ? { type: v.type ?? 'http', url: v.url } : { type: 'stdio', command: v.command, args: v.args ?? [] }]));
outputs.set('.vscode/mcp.json', JSON.stringify({ servers }, null, 2) + '\n');

// Write or check. Also remove generated files whose source was deleted.
let stale = 0;
const generatedDirs = { '.github/instructions': '.instructions.md', '.github/agents': '.agent.md' };
for (const [dir, ext] of Object.entries(generatedDirs)) {
  if (!existsSync(join(root, dir))) continue;
  for (const f of readdirSync(join(root, dir)).filter((x) => x.endsWith(ext))) {
    const rel = `${dir}/${f}`;
    if (!outputs.has(rel)) { stale++; console.error(`orphan: ${rel}`); if (!check) rmSync(join(root, rel)); }
  }
}
for (const [rel, content] of outputs) {
  const abs = join(root, rel);
  const current = existsSync(abs) ? readFileSync(abs, 'utf8').replace(/\r\n/g, '\n') : null;
  if (current === content) continue;
  stale++;
  if (check) console.error(`stale: ${rel}`);
  else { mkdirSync(dirname(abs), { recursive: true }); writeFileSync(abs, content); }
}
if (check && stale) { console.error('Run: node tools/sync-agent-config.mjs'); process.exit(1); }
console.log(check ? 'agent config in sync' : `synced (${stale} updated, ${outputs.size} generated files)`);
