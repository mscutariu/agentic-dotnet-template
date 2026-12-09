<!-- GENERATED from AGENTS.md + docs/agents/copilot-additions.md by tools/sync-agent-config.mjs. Do not edit; edit the source and re-run. -->

# AGENTS.md

Single source of truth for every coding agent (Claude Code, GitHub Copilot, others).
Claude Code reads it via `@AGENTS.md` in `CLAUDE.md`. Copilot in VS 2026 does not read this file, so
`.github/copilot-instructions.md` is **generated** from it (`node tools/sync-agent-config.mjs`). Edit this file, never the copy.

## Product
<!-- TEMPLATE: replace with 3 lines on what this system is, who uses it, and the one thing that must never break. -->
Multi-tenant web app: ASP.NET Core API + Angular client. `Notes` is the reference vertical slice; copy its shape for new features.
Specs: `docs/specs/`. Decisions: `docs/adr/`. Operating standard: `FRAMEWORK.md`.

## Layout
| Path | What |
|---|---|
| `src/Starter.Api` | ASP.NET Core minimal API, .NET 10 LTS, EF Core 10 (SQL Server) |
| `src/Starter.Api/Features/<Feature>/` | Vertical slice: entity + EF config, contracts, endpoints. Reference: `Features/Notes` |
| `src/Starter.Api/Infrastructure/` | Cross-cutting: `Data/` (DbContext, migrations), `Tenancy/` |
| `tests/Starter.Api.Tests` | xUnit v3 integration tests via `WebApplicationFactory` + SQLite in-memory |
| `client/` | Angular 22: standalone, signals, zoneless, Vitest, angular-eslint |
| `docs/prompts/` | Tool-neutral prompt library |

## Commands (run from repo root unless noted)
| Task | Command |
|---|---|
| Build | `dotnet build` |
| Test API | `dotnet test` |
| One test | `dotnet test --filter-method "*Create_ValidRequest*"` |
| Format check | `dotnet format --verify-no-changes` |
| Add migration | `dotnet ef migrations add <Name> -p src/Starter.Api -o Infrastructure/Data/Migrations` |
| Run API | `docker compose up -d` then `dotnet run --project src/Starter.Api` (http://localhost:5080) |
| Client lint / test / build | `cd client && npm run lint && npm test -- --watch=false && npm run build` |
| Agent config in sync | `node tools/sync-agent-config.mjs --check` |

## Definition of done
All commands above green, with the command output shown as evidence. No evidence = not done.

## Non-negotiables
- **Tenant isolation.** Every tenant-owned entity implements `ITenantOwned` and gets a query filter in `AppDbContext`. Never use `IgnoreQueryFilters()`. Every new endpoint gets a cross-tenant test (see `Get_OtherTenantsNote_Returns404`). Never accept `TenantId` from request input.
- **Secrets** come from user-secrets, environment or Key Vault. Never in `appsettings*.json` or code (the dev SQL password in `appsettings.Development.json` and `compose.yaml` is a throwaway local value).
- **Quality gates are fixed.** Do not edit `Directory.Build.props`, `.editorconfig`, `global.json` or `client/eslint.config.js` to silence a warning. No `#pragma warning disable` / `// eslint-disable` without a comment explaining why and human approval.
- **Migrations** are generated with `dotnet ef`, never hand-written or edited. Review the SQL (`dotnet ef migrations script`).
- **Packages**: versions only in `Directory.Packages.props`. Ask before adding any NuGet or npm dependency.
- **Generated files** (`.github/copilot-instructions.md`, `.github/instructions/`, `.github/agents/`, `.vscode/mcp.json`) are never edited by hand.

## C# conventions
- File-scoped namespaces; one public type per file except small related records.
- Minimal API endpoints are `static` methods returning `TypedResults` / `Results<...>`; one `MapGroup` per feature.
- Request validation via DataAnnotations on request records (`AddValidation()`); domain rules in the handler.
- Async all the way; every async method takes and passes `CancellationToken`. No `.Result` / `.Wait()`.
- `TimeProvider`, not `DateTime.Now`/`UtcNow`. IDs: `Guid.CreateVersion7()`.
- `AsNoTracking()` for reads; project to response records in the query.
- Errors: ProblemDetails. No exceptions for control flow. 404 (not 403) for other tenants' data.

## Angular conventions
- Standalone components only; `ChangeDetectionStrategy.OnPush`; no NgModules; no zone.js.
- State: signals (`signal`, `computed`, `httpResource`/`resource`). RxJS only for streams that need operators.
- `inject()` not constructor injection. Native control flow (`@if`, `@for` with `track`).
- No `any`. API models mirror C# contracts in `features/<feature>/<feature>.model.ts`.
- Accessibility: WCAG 2.2 AA, semantic HTML, labelled controls, `role="status"`/`role="alert"` for async states.

## Tests
- Write or update the failing test first; a human reviews tests before implementation is accepted.
- API: test through HTTP (`ApiFactory`), name `Method_Scenario_Expected`, one behaviour per test.
- Client: Vitest + TestBed + `HttpTestingController`; assert on rendered output, not internals.
- Never weaken or delete an assertion to get green.

## Git
- Branch per task; small commits; conventional commit messages (`feat:`, `fix:`, `test:`, `chore:`).
- Agents never force-push or rewrite history. Every PR uses `.github/pull_request_template.md`.
- The agent that wrote a PR never gives its machine review: Claude-authored PRs get Copilot code review, Copilot-authored PRs get the Claude `reviewer` subagent.

## Gotchas
<!-- TEMPLATE: add a line each time an agent repeats a mistake or a review catches a missing fact. -->
- SQLite (tests) cannot ORDER BY `DateTimeOffset`; `AppDbContext` converts it for SQLite only (ADR 0003).

## Copilot specifics

- This file is generated from `AGENTS.md` + `docs/agents/copilot-additions.md`. Edit those, then run `node tools/sync-agent-config.mjs`.
- Path-specific rules: `.github/instructions/*.instructions.md` (generated from `.claude/rules/`).
- Skills in `.claude/skills/` apply to Copilot too: `spec`, `adr`, `tdd`, `add-vertical-slice`, `ng-feature`, `ef-migration`, `pr-self-review`.
- Custom agents: `.github/agents/` (generated from `.claude/agents/`). Reusable prompts: `.github/prompts/` (wrappers around `docs/prompts/`).
- Hooks: `.github/hooks/guardrails.json` runs for the Copilot cloud agent and CLI. **Visual Studio does not run hooks**: before you say you are done in the IDE, run the Definition-of-done commands yourself and show the output. The git pre-commit hook (`.githooks/pre-commit`) and CI are the backstop.
- Code review: prioritise tenant isolation, authorization, secrets, missing cross-tenant tests, async/`CancellationToken` misuse, EF N+1. Skip style issues the analyzers and ESLint already enforce.
