---
name: ef-migration
description: Create and review an EF Core migration after a model change. Use whenever an entity, DbContext, or entity configuration changed, or when asked to add/remove a migration. Never hand-edit files in Migrations/.
argument-hint: "<MigrationName in PascalCase>"
allowed-tools: Bash(dotnet ef migrations add *), Bash(dotnet ef migrations script *), Bash(dotnet ef migrations list *), Bash(dotnet ef migrations remove *), Bash(dotnet build *)
---

# EF Core migration: $ARGUMENTS

1. `dotnet build` must be green first.
2. Generate:
   `dotnet ef migrations add $ARGUMENTS -p src/Starter.Api -o Infrastructure/Data/Migrations`
3. Produce the SQL for review (idempotent script from the previous migration):
   `dotnet ef migrations script -p src/Starter.Api --idempotent`
   Show only the part for this migration.
4. Review the generated migration and SQL against this checklist and report each item as OK / ISSUE:
   - [ ] Only the intended tables/columns changed (no unexpected drops or renames turned into drop+add).
   - [ ] No data loss: any `DropColumn`/`DropTable`/type narrowing is called out explicitly.
   - [ ] Tenant-owned tables have `TenantId` NOT NULL and an index starting with `TenantId`.
   - [ ] String columns have explicit lengths (no `nvarchar(max)` unless intended).
   - [ ] New NOT NULL columns on existing tables have a default or a backfill plan.
   - [ ] Index creation on large tables noted as an operational risk (online index / maintenance window).
5. If an ISSUE needs a model change: `dotnet ef migrations remove -p src/Starter.Api`, fix the model, repeat. Do not patch the migration file.
6. Never run `dotnet ef database update` against anything but the local Docker database, and only when the human asks.
