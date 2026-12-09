# ADR 0001: One source of truth for agent instructions

- Status: Accepted (2026-12-09)
- Context: The team runs two agents: Claude Code (primary) and GitHub Copilot (full second agent: VS 2026 agent mode, custom agents, cloud agent, code review). Each reads different files; VS 2026 Copilot Chat does not read `AGENTS.md`, and the MCP config keys differ (`mcpServers` vs `servers`). Duplicated prose drifts within weeks.
- Decision:
  - Tool-neutral rules live in `AGENTS.md`; `CLAUDE.md` imports it.
  - Claude Code formats are the source: `.claude/rules/`, `.claude/agents/`, `.mcp.json`. Skills in `.claude/skills/` are read by both tools directly.
  - `tools/sync-agent-config.mjs` generates `.github/copilot-instructions.md`, `.github/instructions/`, `.github/agents/`, `.vscode/mcp.json`. CI and the pre-commit hook fail on drift; a Claude hook blocks hand edits.
  - "Must always / must never" rules are hooks, permissions, analyzers or CI, not prose. Copilot in Visual Studio runs no hooks, so G3 (pre-commit) and G4 (CI) are the enforced backstop for IDE work.
- Consequences: one edit point; generated files are read-only by convention and by hook; Copilot loses Claude-only enforcement (agent-scoped hooks, `permissionMode`), which the generated agents state as instructions.
