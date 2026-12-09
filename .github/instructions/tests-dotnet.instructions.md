---
applyTo: "tests/**/*.cs"
---
<!-- GENERATED from .claude/rules/tests-dotnet.md by tools/sync-agent-config.mjs. Do not edit; edit the source and re-run. -->
# .NET tests

- xUnit v3 on Microsoft.Testing.Platform. Use `TestContext.Current.CancellationToken` for every async call.
- Integration tests go through HTTP with `ApiFactory` (one factory per test class via `IAsyncLifetime`). Do not new up `AppDbContext` in tests except for seeding.
- Name: `Method_Scenario_Expected`. Arrange / Act / Assert separated by blank lines. One behaviour per test.
- Every endpoint: happy path, validation failure (400), not found (404), and cross-tenant isolation.
- SQLite in-memory is a stand-in for SQL Server. If behaviour depends on the provider (collation, concurrency, SQL translation), flag it; it belongs in a Testcontainers suite (ADR 0003).
- Never weaken an assertion or delete a failing test to get green. Report it instead.
