---
name: ng-feature
description: Add an Angular feature (standalone OnPush component, model, lazy route, Vitest spec) against an existing API endpoint. Use for client-only work; use add-vertical-slice when the API changes too.
argument-hint: "<feature name> <endpoint, e.g. GET /api/notes>"
---

# Angular feature: $ARGUMENTS

Reference: `client/src/app/features/notes/`. Rules: `.claude/rules/angular.md`. Use the Angular CLI MCP (`get_best_practices`) if unsure about an API.

1. **Plan (stop for approval):** files, component inputs/outputs, states (loading / error / empty / data), route path.
2. **Spec first:** `client/src/app/features/<feature>/<name>.spec.ts` with `HttpTestingController`: data rendered, empty state, error state. Run `cd client && npx vitest run <spec>`; expect failure.
3. **Model:** `<feature>.model.ts` mirroring the C# response record (cite the file).
4. **Component:** standalone, `ChangeDetectionStrategy.OnPush`, `httpResource` for reads, native control flow, accessible states (`role="status"`, `role="alert"`), labelled controls.
5. **Route:** lazy `loadComponent` in `app.routes.ts`.
6. **Verify:** `cd client && npm run lint && npm test -- --watch=false && npm run build`. Show output.
7. Suggest the `frontend-reviewer` subagent for review.
