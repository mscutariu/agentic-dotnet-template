#!/usr/bin/env node
// PreToolUse hook for Edit|Write|MultiEdit|NotebookEdit.
// deny  -> generated / secret / production files (hard block, reason shown to Claude)
// ask   -> quality-gate and agent-config files (human must approve)
// --tests-only -> used by the test-writer subagent: deny anything that is not a test file.
// --copilot     -> emit the GitHub Copilot hook output format (.github/hooks/guardrails.json) instead of Claude Code's.
// Payload: Claude Code and Copilot's PascalCase hook format both send tool_input; Copilot tools may use `path`.
import { isAbsolute, relative, resolve, sep } from 'node:path';

function safeParse(text) { try { return JSON.parse(text); } catch { return {}; } }

const input = JSON.parse(await new Promise((r) => { let d = ''; process.stdin.on('data', (c) => (d += c)); process.stdin.on('end', () => r(d || '{}')); }));
const toolInput = typeof input.tool_input === 'string' ? safeParse(input.tool_input) : (input.tool_input ?? {});
const filePath = toolInput.file_path ?? toolInput.notebook_path ?? toolInput.path;
if (!filePath) process.exit(0);

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
const rel = relative(projectDir, isAbsolute(filePath) ? filePath : resolve(projectDir, filePath)).split(sep).join('/');

const deny = [
  [/(^|\/)Migrations\/.*\.cs$/, 'Migrations are generated. Use the ef-migration skill (dotnet ef migrations add/remove).'],
  [/(^|\/)appsettings\.Production.*\.json$/, 'Production config is managed outside the repo.'],
  [/(^|\/)\.env(\..*)?$/, 'Secrets files are off-limits. Use dotnet user-secrets or environment variables.'],
  [/\.(pfx|pem|key|snk)$/, 'Key material is off-limits.'],
  [/^\.github\/instructions\/.*\.instructions\.md$/, 'Generated file. Edit .claude/rules/<name>.md and run node tools/sync-agent-config.mjs.'],
  [/^\.github\/agents\/.*\.agent\.md$/, 'Generated file. Edit .claude/agents/<name>.md and run node tools/sync-agent-config.mjs.'],
  [/^\.github\/copilot-instructions\.md$/, 'Generated file. Edit AGENTS.md and run node tools/sync-agent-config.mjs.'],
  [/^\.vscode\/mcp\.json$/, 'Generated file. Edit .mcp.json and run node tools/sync-agent-config.mjs.'],
];
const ask = [
  [/^(Directory\.Build\.props|Directory\.Packages\.props|\.editorconfig|global\.json)$/, 'Quality-gate / package file. Human approval required.'],
  [/^client\/(eslint\.config\.js|tsconfig.*\.json|angular\.json|package\.json)$/, 'Client toolchain config. Human approval required.'],
  [/^(\.claude\/settings\.json|\.claude\/hooks\/|\.github\/hooks\/|\.github\/workflows\/|\.githooks\/|tools\/sync-agent-config\.mjs$|AGENTS\.md$|CLAUDE\.md$|FRAMEWORK\.md$)/, 'Agent guardrail/config file. Human approval required.'],
];

const copilot = process.argv.includes('--copilot');

function decide(decision, reason) {
  // Copilot cloud agent treats "ask" as "deny"; that is the intended safe default for unattended runs.
  const out = copilot
    ? { permissionDecision: decision, permissionDecisionReason: reason }
    : { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: decision, permissionDecisionReason: reason } };
  process.stdout.write(JSON.stringify(out));
  process.exit(0);
}

if (process.argv.includes('--tests-only')) {
  const isTest = /^tests\//.test(rel) || /\.spec\.ts$/.test(rel);
  if (!isTest) decide('deny', `test-writer may only edit tests/** or *.spec.ts (attempted: ${rel}). Report the production change needed instead.`);
}
for (const [re, reason] of deny) if (re.test(rel)) decide('deny', `${rel}: ${reason}`);
for (const [re, reason] of ask) if (re.test(rel)) decide('ask', `${rel}: ${reason}`);
process.exit(0);
