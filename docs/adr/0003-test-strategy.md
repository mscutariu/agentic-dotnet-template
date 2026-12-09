# ADR 0003: API test strategy

- Status: Accepted (2026-12-09)
- Context: Agents iterate faster when tests run in seconds without Docker. Production DB is SQL Server.
- Decision:
  - Default suite: `WebApplicationFactory` + SQLite in-memory (`ApiFactory`). Runs in ~3 s, no Docker.
  - xUnit v3 on Microsoft.Testing.Platform (`global.json` → `test.runner`), required by `dotnet test` on .NET 10 SDK for xUnit v3.
  - Provider-specific behaviour gets a separate Testcontainers (SQL Server) suite when the first such case appears.
- Known gap (already hit): SQLite cannot `ORDER BY` `DateTimeOffset`; `AppDbContext.ConfigureConventions` converts it to ticks only when the provider is SQLite. Treat further provider workarounds as a signal to add the Testcontainers suite instead.
