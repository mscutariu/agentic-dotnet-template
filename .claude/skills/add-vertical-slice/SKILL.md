---
name: add-vertical-slice
description: Add a full-stack feature slice (EF entity, minimal API endpoints, integration tests, Angular feature component and spec) following the Notes reference slice. Use when asked to add a new resource, entity, endpoint set, or feature page.
argument-hint: "<FeatureName> <short description of the resource and its fields>"
---

# Add vertical slice: $ARGUMENTS

Reference implementation to copy the shape from (read these first, do not skip):
- `src/Starter.Api/Features/Notes/` (entity + config, contracts, endpoints)
- `tests/Starter.Api.Tests/Features/Notes/NoteEndpointsTests.cs`
- `client/src/app/features/notes/`

## Steps

1. **Plan (stop for approval).** Output: entity fields with types and max lengths, endpoints (verb, route, operation name, result types), validation rules, the test list, and client files. Flag anything touching auth, tenancy or shared infrastructure.
2. **Tests first (API).** Create `tests/.../Features/<Feature>/<Feature>EndpointsTests.cs` covering: 201/200 happy path, 400 validation per rule, 404 not found, 409 conflicts if any, **cross-tenant 404 and list isolation**. Run `dotnet test`: they must fail for the right reason (missing endpoint), not compile errors in unrelated code.
3. **API.** In `src/Starter.Api/Features/<Feature>/`:
   - `<Entity>.cs`: implements `ITenantOwned`, `Guid.CreateVersion7()` id, `IEntityTypeConfiguration<T>` in the same file.
   - `<Feature>Contracts.cs`: request records with DataAnnotations, response record with `From(entity)`.
   - `<Feature>Endpoints.cs`: `Map<Feature>Endpoints`, static handlers, `TypedResults`, `.WithName(...)`.
   - `AppDbContext`: add `DbSet` and `HasQueryFilter` for the tenant.
   - `Program.cs`: `api.Map<Feature>Endpoints();`
4. **Migration.** Invoke the `ef-migration` skill with name `Add<Feature>`.
5. **Run** `dotnet test` until green. Do not modify the tests to pass unless the test itself is wrong; if so, say why.
6. **Client.** In `client/src/app/features/<feature>/`: `<feature>.model.ts` mirroring the response record, list component using `httpResource`, OnPush, accessible table/states, lazy route in `app.routes.ts`, spec with `HttpTestingController` (rows rendered + empty state).
7. **Verify** (all must pass): `dotnet format --verify-no-changes`, `dotnet test`, `cd client && npm run lint && npm test -- --watch=false && npm run build`.
8. **Summarise**: files changed, tests added, anything deferred or assumed.
