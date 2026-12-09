# Tests first

Acceptance criteria:
{{paste criteria}}

Write failing tests only (no production code). Follow `.claude/rules/tests-dotnet.md` / `.claude/rules/angular.md`.
Always include validation 400s, not-found 404, and cross-tenant isolation.
Run them and confirm each fails because the feature is missing.
Output a table: Criterion | Test name | Fails as expected (Y/N).
