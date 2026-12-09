#!/usr/bin/env node
// SessionStart hook: give the agent current state without bloating CLAUDE.md.
// stdout from a SessionStart hook is added to Claude's context.
import { spawnSync } from 'node:child_process';
import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const git = (...args) => spawnSync('git', args, { cwd: projectDir, encoding: 'utf8' }).stdout?.trim() ?? '';

const branch = git('branch', '--show-current') || '(detached)';
const dirty = git('status', '--porcelain').split('\n').filter(Boolean).length;
const specsDir = join(projectDir, 'docs', 'specs');
const drafts = existsSync(specsDir)
  ? readdirSync(specsDir).filter((f) => /^\d{4}-.*\.md$/.test(f)).slice(-3)
  : [];

const lines = [
  `Branch: ${branch}. Uncommitted files: ${dirty}.`,
  drafts.length ? `Most recent specs: ${drafts.map((f) => `docs/specs/${f}`).join(', ')}.` : 'No specs yet in docs/specs/.',
  'Reminder: plan first for non-trivial work; tests before code; show command output as evidence.',
];
process.stdout.write(lines.join('\n') + '\n');
