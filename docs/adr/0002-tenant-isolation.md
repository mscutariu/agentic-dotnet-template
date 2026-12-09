# ADR 0002: Tenant isolation via EF Core global query filters

- Status: Accepted (2026-12-09), tenant source is a placeholder.
- Context: Shared database, shared schema, multi-tenant. Cross-tenant data leaks are the highest-impact defect class.
- Decision:
  - Tenant-owned entities implement `ITenantOwned`; `AppDbContext` applies `HasQueryFilter(e => e.TenantId == CurrentTenantId)` and stamps `TenantId` on insert; changing `TenantId` throws.
  - Tenant is resolved once per request into `ITenantContext`. **Current source: `X-Tenant-Id` header (dev placeholder).** Target: tenant claim from a validated OAuth access token; the header must then be removed.
  - Other tenants' resources return 404, never 403.
  - Unique indexes start with `TenantId`.
  - Every endpoint has a cross-tenant test.
- Consequences: `IgnoreQueryFilters()` is banned outside reviewed admin code. Raw SQL must add the tenant predicate manually.
