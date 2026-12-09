---
applyTo: "src/**/Infrastructure/Data/**/*.cs,src/**/Features/**/*.cs"
---
<!-- GENERATED from .claude/rules/efcore.md by tools/sync-agent-config.mjs. Do not edit; edit the source and re-run. -->
# EF Core

- Entity configuration lives next to the entity as `IEntityTypeConfiguration<T>`; `ApplyConfigurationsFromAssembly` picks it up.
- New tenant-owned entity: implement `ITenantOwned`, add `HasQueryFilter(e => e.TenantId == CurrentTenantId)` in `AppDbContext.OnModelCreating`, include `TenantId` as the first column of every unique index.
- Strings get explicit `HasMaxLength`. Enums stored as strings (`HasConversion<string>()`).
- Reads: `AsNoTracking()`. No lazy loading. No `IgnoreQueryFilters()`. No raw SQL with string interpolation (`FromSqlInterpolated` only, and only with review).
- Schema changes: use the `ef-migration` skill. Do not touch `Migrations/` by hand.
