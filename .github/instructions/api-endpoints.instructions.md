---
applyTo: "src/**/Features/**/*.cs,src/**/Program.cs"
---
<!-- GENERATED from .claude/rules/api-endpoints.md by tools/sync-agent-config.mjs. Do not edit; edit the source and re-run. -->
# Minimal API endpoints

- One `<Feature>Endpoints.cs` per slice with a `Map<Feature>Endpoints(this IEndpointRouteBuilder)` extension; register it in `Program.cs` under the `/api` group.
- Handlers are `internal static async Task<Results<...>>` methods, not lambdas, so tests and OpenAPI see typed results.
- Always `.WithName("<Verb><Feature>")` for a stable OpenAPI operationId (the Angular client depends on it).
- Return `TypedResults.*`. 404 for "not found or not yours" (never 403, which leaks existence across tenants).
- Request records: DataAnnotations for shape (`Required`, `StringLength`, `Range`, `RegularExpression`); business rules in the handler, returning `Conflict`/`ValidationProblem`.
- Never accept `TenantId` in a request body or route. It comes from `ITenantContext` only.
- Response records have a static `From(entity)` mapper; list endpoints project with `Select` in the query.
