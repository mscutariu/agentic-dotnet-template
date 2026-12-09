# Agentic setup: what each piece is and why

Verified against vendor docs on 2026-12-09 (Claude Code docs, GitHub Copilot customization docs, MS Learn, angular.dev). Tool support changes monthly; re-check edge cases before relying on them. Operating standard: [FRAMEWORK.md](../FRAMEWORK.md).

## Map: source of truth → who reads it

| Piece | Source (edit this) | Claude Code | Copilot | Enforced? |
|---|---|---|---|---|
| Project context | `AGENTS.md` | via `@AGENTS.md` in `CLAUDE.md` | cloud agent + code review read it; VS 2026 Chat reads generated `.github/copilot-instructions.md` | No |
| Tool additions | `CLAUDE.md`, `docs/agents/copilot-additions.md` | `CLAUDE.md` | merged into `copilot-instructions.md` | No |
| Path rules | `.claude/rules/*.md` (`paths:`) | directly | generated `.github/instructions/*.instructions.md` (`applyTo:`) | No |
| Skills | `.claude/skills/<name>/SKILL.md` | directly | directly (`.claude/skills/` is a Copilot skill location) | No |
| Agents | `.claude/agents/*.md` | subagents | generated `.github/agents/*.agent.md` | Tool lists: yes |
| Prompts | `docs/prompts/*.md` | `@docs/prompts/<file>.md` | `.github/prompts/*.prompt.md` wrappers (`/name`) | No |
| MCP | `.mcp.json` (`mcpServers`) | directly | generated `.vscode/mcp.json` (`servers`; VS 2026 + VS Code) | n/a |
| Permissions | `.claude/settings.json` | always | n/a | **Yes** |
| Hooks | `.claude/hooks/*.mjs` | `.claude/settings.json` | `.github/hooks/guardrails.json` (cloud agent + CLI only; **not Visual Studio**) | **Yes** |
| Pre-commit | `.githooks/pre-commit` | every commit | every commit | **Yes** (once enabled) |
| Build gates | `Directory.Build.props`, `.editorconfig`, `client/eslint.config.js` | every build | every build | **Yes** |
| CI | `.github/workflows/` | every PR | every PR | **Yes** |

After editing any source in the table: `node tools/sync-agent-config.mjs`. CI and pre-commit fail if you forget.

## Skills
| Skill | Who starts it | Purpose |
|---|---|---|
| `spec` | Human only | Interview → `docs/specs/NNNN-*.md` with Given/When/Then criteria |
| `adr` | Human only | Draft ADR from `docs/adr/0000-template.md` |
| `tdd` | Both | Red → review → green → refactor with test evidence |
| `add-vertical-slice` | Both | Full-stack slice copying `Features/Notes` |
| `ng-feature` | Both | Angular-only feature against an existing endpoint |
| `ef-migration` | Both | Generate + review migration SQL; never hand-edit |
| `pr-self-review` | Both | Run gates, checklist, fill PR template |

Official skills on top (install per machine, not vendored): `/plugin marketplace add dotnet/skills` (then e.g. `dotnet-test`, `dotnet-aspnetcore`, `dotnet-data`), `npx skills add https://github.com/angular/skills`.

## Agents
| Agent | Edits? | Model | Use |
|---|---|---|---|
| `architect` | No | opus | Options, trade-offs, tier, ADR outline |
| `explorer` | No | haiku | Fast codebase search |
| `reviewer` | No | opus | Fresh-context review vs spec + PR checklist; cross-reviews Copilot PRs |
| `security-reviewer` | No | opus | Tenant isolation, authZ, secrets, injection, agent supply chain |
| `frontend-reviewer` | No | sonnet | Signals, zoneless, a11y, types |
| `test-writer` | `tests/**`, `*.spec.ts` only (hook-enforced in Claude) | sonnet | Failing tests from acceptance criteria |

Copilot copies keep the instructions and tool limits; Claude-only enforcement (`permissionMode`, agent-scoped hooks, model choice) becomes an instruction there.

## Hooks
All hooks are Node `.mjs` in exec form, so they run the same on Windows, macOS, Linux and CI.
| Hook | Event | Effect |
|---|---|---|
| `guard-paths.mjs` | PreToolUse (edit tools) | Deny: migrations, prod config, `.env`, keys, generated Copilot files. Ask: gate files, agent config, workflows |
| `post-edit.mjs` | PostToolUse (edit tools) | C#: `dotnet format` + build owning project; client: `eslint --fix`. Errors exit 2 |
| `stop-gate.mjs` | Stop / Copilot `agentStop` | Build + tests (and client lint/tests) for changed areas; agent cannot finish while red |
| `session-start.mjs` | SessionStart | Branch, dirty files, recent specs into context |

## One-time setup per clone
```bash
git config core.hooksPath .githooks     # enables G3 pre-commit
dotnet tool restore
cd client && npm ci
```

## Known limits / verify yourself (unverified in a live session as of 2026-12-09)
- `.claude/rules` `paths:` loading, subagent `permissionMode: plan`, agent-scoped hooks: confirm with `/memory`, `/agents`, and a deliberate violation (ask `test-writer` to edit `Program.cs`).
- `.github/hooks/guardrails.json` mixes `PreToolUse` (PascalCase, snake_case payload shared with Claude) and `agentStop` (camelCase). Confirm both fire in the Copilot cloud agent on a test issue.
- Copilot tool aliases in generated agents (`read`, `search`, `edit`, `execute`): confirm in the VS 2026 agent picker.
- CodeQL and dependency review are skipped on private repos (need GitHub Code Security).
