---
applyTo: "client/**/*.ts,client/**/*.html,client/**/*.css"
---
<!-- GENERATED from .claude/rules/angular.md by tools/sync-agent-config.mjs. Do not edit; edit the source and re-run. -->
# Angular (v22, zoneless, signals)

Based on the official https://angular.dev/assets/context/best-practices.md, plus team deltas.

- Standalone components only (do not set `standalone: true`, it is the default). `changeDetection: ChangeDetectionStrategy.OnPush`.
- Features live in `src/app/features/<feature>/`: `<feature>.model.ts`, components, `*.spec.ts`. Shared infra in `src/app/core/`.
- Routes lazy-load with `loadComponent`.
- State with `signal`, `computed`, `linkedSignal`; HTTP reads with `httpResource`; writes via `HttpClient` in a service. No `BehaviorSubject` for component state.
- `inject()` for DI. `input()` / `output()` functions, not decorators. `host` object, not `@HostBinding`/`@HostListener`.
- Templates: `@if` / `@for (...; track id)` / `@switch`. No `ngClass`/`ngStyle`; use `[class.x]` / `[style.x]`. No logic beyond simple expressions.
- Forms: reactive or signal forms; every control has a `<label>`.
- No `any`; prefer `unknown` + narrowing. Strict TypeScript stays on.
- Tests: Vitest + TestBed; mock HTTP with `HttpTestingController`; assert on rendered DOM.
