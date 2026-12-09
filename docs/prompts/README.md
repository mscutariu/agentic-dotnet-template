# Prompt library

Tool-neutral, versioned prompts. One file per job. Placeholders in `{{double braces}}`.

| Prompt | Use when | Claude Code | Copilot (VS / VS Code) |
|---|---|---|---|
| [spec-interview](spec-interview.md) | Starting a feature with a fuzzy idea | `@docs/prompts/spec-interview.md` + idea | `/spec-interview` |
| [plan-feature](plan-feature.md) | Spec exists; need an implementation plan | plan mode + `@docs/prompts/plan-feature.md` | `/plan-feature` |
| [tests-first](tests-first.md) | Turning acceptance criteria into failing tests | `test-writer` subagent | `/tests-first` |
| [review-diff](review-diff.md) | Reviewing any diff (yours, a colleague's, an agent's) | `@docs/prompts/review-diff.md` | `/review-diff` |
| [explain-area](explain-area.md) | Onboarding to unfamiliar code | `@docs/prompts/explain-area.md` | `/explain-area` |
| [debug-failure](debug-failure.md) | A test/build fails and the cause is unclear | `@docs/prompts/debug-failure.md` | `/debug-failure` |

Rules for adding a prompt:
- It must have been used successfully at least twice. One-offs stay in chat history.
- State the output format explicitly. Prompts without one drift.
- If a prompt needs repo knowledge every time, it belongs in `AGENTS.md` or a rule, not here.
- If it is a multi-step procedure with commands, make it a skill in `.claude/skills/` instead (both tools read skills).
- Each prompt file starts with front matter: `id`, `purpose`, `tier` (T0-T3, see FRAMEWORK.md), `inputs`, `owner`, `last-validated` (date).
- Each prompt ends by stating the evidence the agent must return (commands run + output).
