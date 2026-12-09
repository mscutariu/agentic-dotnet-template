## Copilot specifics

- This file is generated from `AGENTS.md` + `docs/agents/copilot-additions.md`. Edit those, then run `node tools/sync-agent-config.mjs`.
- Path-specific rules: `.github/instructions/*.instructions.md` (generated from `.claude/rules/`).
- Skills in `.claude/skills/` apply to Copilot too: `spec`, `adr`, `tdd`, `add-vertical-slice`, `ng-feature`, `ef-migration`, `pr-self-review`.
- Custom agents: `.github/agents/` (generated from `.claude/agents/`). Reusable prompts: `.github/prompts/` (wrappers around `docs/prompts/`).
- Hooks: `.github/hooks/guardrails.json` runs for the Copilot cloud agent and CLI. **Visual Studio does not run hooks**: before you say you are done in the IDE, run the Definition-of-done commands yourself and show the output. The git pre-commit hook (`.githooks/pre-commit`) and CI are the backstop.
- Code review: prioritise tenant isolation, authorization, secrets, missing cross-tenant tests, async/`CancellationToken` misuse, EF N+1. Skip style issues the analyzers and ESLint already enforce.
