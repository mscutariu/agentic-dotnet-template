# Agentic development framework (operating standard)

Version **0.2** (2026-12-09). Canonical document: [Agentic Development Framework for .NET Tech Leads](https://claude.ai/artifact/Pxo86SWaFM9h5YSayoCkCi).
This file is the repo-local summary agents and humans follow. When the canonical document changes, this file and the config it describes are updated in the same PR.

**Principle:** instructions are advisory, gates are deterministic. Anything that must always or never happen lives in hooks, permissions, analyzers or CI.

## Autonomy tiers
| Tier | Agent role | Typical tasks | Human gate |
|---|---|---|---|
| T0 Assist | Explains, drafts | Q&A, spec drafts, ADR drafts | None (no code change) |
| T1 Pair | Edits in your working tree, you watch each step | Auth, tenancy, data migrations, cross-cutting infrastructure, core domain | Line-by-line review + local tests |
| T2 Delegate | Plans, implements, tests on a branch | CRUD slices, Angular components, test backfill, refactors behind tests | PR review against the checklist + CI green |
| T3 Autonomous | Background agent opens a PR from an issue | Dependency bumps, analyzer clean-up, docs, flaky-test triage | CI green + 1 reviewer; never auto-merge |

- Never above T1: authN/authZ, crypto, tenant isolation, schema migrations against shared DBs, prod infrastructure-as-code.
- Promote a task type T1 → T2 after 5 consecutive agent PRs of that type merge with no major findings.
- The human who merges owns the code.

## Workflow (every tier)
Spec (`/spec`) → Plan (plan mode, `architect`) → Tests first (`/tdd`, `test-writer`) → Implement → Verify (Stop hook, evidence) → Review (other agent + human) → Commit.

## Two agents
| Work | Claude Code | Copilot |
|---|---|---|
| T1/T2 implementation | Primary | VS 2026 agent mode for small edits |
| T3 issue → PR | `claude -p` in Actions | Primary (cloud agent) |
| PR review | Reviews Copilot PRs (`reviewer`) | Reviews Claude PRs (code review) |

Source of truth → generated copies: see `docs/agentic-setup.md` and `tools/sync-agent-config.mjs`.

## Quality gates
| Gate | Where | Blocks |
|---|---|---|
| G1 Edit-time | Claude `PostToolUse` hook: format + build/lint the file | Nothing (feedback) |
| G2 Turn-end | Claude `Stop` / Copilot `agentStop` hook: build + tests | Agent finishing |
| G3 Commit | `.githooks/pre-commit`: format, config sync, local/secret files, gitleaks | Commit |
| G4 PR | GitHub Actions: config sync, gitleaks, build, tests, migrations-in-sync, client lint/test/build; CodeQL + dependency review on public repos | Merge |
| G5 Merge | Branch ruleset on `main`: required checks, 1 approval (2 for T1 areas), resolved conversations | Merge |

## Metrics (label agent PRs `agent:t1|t2|t3`)
DORA four keys; agent PR share; review rework rate; reverts/hotfixes within 14 days of an agent PR; time in review; context-file churn.
