## What and why
<!-- Link the spec (docs/specs/...) or issue. One paragraph. -->

**Tier** (FRAMEWORK.md): T0 / T1 / T2 / T3 &nbsp;·&nbsp; **Authored by:** human / Claude Code / Copilot &nbsp;·&nbsp; add label `agent:t1|t2|t3` if an agent wrote it

## Evidence
<!-- Commands run + output (last lines). Screenshots for UI. No evidence = not done. -->
```text
dotnet format --verify-no-changes
dotnet test
cd client && npm run lint && npm test -- --watch=false && npm run build
```

## Review checklist (human reviewer ticks; agents never tick these)
- [ ] Spec/issue linked; every acceptance criterion maps to a test
- [ ] Tests were reviewed before implementation was accepted; they fail without the change
- [ ] Evidence block present and matches CI
- [ ] No new public API, dependency, config key or migration that the spec does not name
- [ ] Tenant isolation: every query filtered by tenant; cross-tenant tests present; no `TenantId` from input
- [ ] AuthZ on every new endpoint; no `[AllowAnonymous]` added silently
- [ ] Errors as ProblemDetails; no swallowed exceptions; no secrets or unnecessary PII in logs
- [ ] Async: no `.Result`/`.Wait()`; `CancellationToken` passed through
- [ ] EF: no N+1, no client evaluation; migration generated (not hand-edited) and SQL reviewed
- [ ] No dead code, speculative abstractions or unused parameters
- [ ] Diff within ~400 changed lines; unrelated changes split out
- [ ] Machine review done by the *other* agent (Claude PR → Copilot review; Copilot PR → `reviewer` subagent)
- [ ] I can explain every changed line
