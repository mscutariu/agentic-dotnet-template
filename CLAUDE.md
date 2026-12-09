@AGENTS.md

# Claude Code specifics

## Workflow (FRAMEWORK.md: Spec → Plan → Implement → Verify → Review → Commit)
1. Unclear work: `/spec <idea>` interviews the human into `docs/specs/<id>.md`. Build in a fresh session from that file.
2. Non-trivial task: plan mode first; list files to change and tests to add; wait for approval.
3. Tests first (`/tdd` or the `test-writer` subagent), then implementation, then the Definition-of-done commands.
4. Before finishing: `/pr-self-review`. The `Stop` hook also runs build + tests and sends you back if they fail.

## What is configured (details: docs/agentic-setup.md)
- Path-scoped rules: `.claude/rules/` (load when matching files are touched).
- Skills: `spec`, `adr`, `tdd`, `add-vertical-slice`, `ng-feature`, `ef-migration`, `pr-self-review`.
- Subagents: `architect`, `explorer`, `reviewer`, `security-reviewer`, `frontend-reviewer` (read-only), `test-writer` (tests only).
- Hooks: protected paths blocked before edit; C#/TS formatted and checked after edit; build + tests gate at turn end.
- MCP (`.mcp.json`): Microsoft Learn docs, Angular CLI. Prefer them over memory for API details.

## Behaviour
- Unsure about a .NET/Angular API that may have changed: check MS Learn / Angular MCP, don't guess.
- When a human correction is general, propose a one-line addition to AGENTS.md (Gotchas) or a rule file.
- After editing `.claude/rules/`, `.claude/agents/`, `AGENTS.md` or `.mcp.json`: run `node tools/sync-agent-config.mjs`.
