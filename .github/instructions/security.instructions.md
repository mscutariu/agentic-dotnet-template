---
applyTo: "src/**/Infrastructure/**,src/**/Program.cs,**/appsettings*.json,compose.yaml"
---
<!-- GENERATED from .claude/rules/security.md by tools/sync-agent-config.mjs. Do not edit; edit the source and re-run. -->
# Security-sensitive code (infrastructure, startup, configuration)

- Secrets from user-secrets, environment or Key Vault; never committed, never logged.
- Never log tokens, API keys, connection strings, or full request/response bodies. Log ids and event types only.
- Tenant resolution lives in `Infrastructure/Tenancy`; the header-based resolver is a placeholder until real auth exists (ADR 0002). Do not trust client-supplied tenant ids beyond that placeholder.
- Data access always via the filtered `AppDbContext`; no `IgnoreQueryFilters()`, no string-built SQL.
- New middleware: think about ordering (exception handler first, tenancy before endpoints) and add a test.
- After changing anything here, run the `security-reviewer` subagent on the diff.
