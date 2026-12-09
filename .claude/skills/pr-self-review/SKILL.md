---
name: pr-self-review
description: Review the current branch diff against the team checklist and run all quality gates before handing work to a human. Use before saying a task is done, or when asked to self-review or prepare a PR.
allowed-tools: Bash(git diff *), Bash(git status *), Bash(git log *), Bash(dotnet build *), Bash(dotnet test *), Bash(dotnet format *), Bash(npm run lint *), Bash(npm test *), Bash(npm run build *)
---

# PR self-review

## 1. Gather
- `git status --short` and `git diff main...HEAD --stat`, then read the full diff.

## 2. Gates (run all, report pass/fail with counts)
- `dotnet format --verify-no-changes`
- `dotnet build`
- `dotnet test`
- If `client/` changed: `cd client && npm run lint && npm test -- --watch=false && npm run build`
- Always: `node tools/sync-agent-config.mjs --check`

## 3. Checklist (each: OK / ISSUE with file:line)
- [ ] Tenant isolation: new entities are `ITenantOwned` + filtered; no `IgnoreQueryFilters`; cross-tenant tests exist.
- [ ] No `TenantId` accepted from request input.
- [ ] Every async call passes `CancellationToken`; no `.Result`/`.Wait()`.
- [ ] No secrets, tokens or connection strings in code, config, logs, or tests.
- [ ] No suppressed warnings / disabled lint rules added; gate files untouched.
- [ ] Nullable: no `!` null-forgiving without justification.
- [ ] Errors as ProblemDetails / typed results; 404 (not 403) for other tenants' data.
- [ ] Tests: behaviour-named, one behaviour each, no weakened assertions.
- [ ] Angular: OnPush, signals, no `any`, accessible states, lazy route.
- [ ] New dependencies: listed and justified.
- [ ] Migrations generated (not hand-edited) and reviewed.

## 4. Output
Fill `.github/pull_request_template.md`: spec link, tier, evidence block (commands + output), then the checklist results. Add label `agent:t1`/`agent:t2`/`agent:t3`.
If touching auth, tenancy, `Program.cs` or `Infrastructure/`: recommend running the `security-reviewer` subagent.
