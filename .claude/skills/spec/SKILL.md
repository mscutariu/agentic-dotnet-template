---
name: spec
description: Interview the human and write a feature spec with testable acceptance criteria to docs/specs/. Use at the start of any feature whose scope, data or edge cases are not written down yet.
argument-hint: "<one-paragraph idea>"
disable-model-invocation: true
---

# Spec: $ARGUMENTS

Follow `docs/prompts/spec-interview.md` exactly.

1. Ask one question at a time (max 12), most decision-relevant first. Propose a default when an answer is vague.
2. Read `docs/specs/` for the next free number. Write `docs/specs/<NNNN>-<kebab-slug>.md` from `docs/specs/TEMPLATE.md`.
3. Every acceptance criterion is Given/When/Then and maps to at least one test name you propose.
4. List non-goals and open questions explicitly. Mark the spec `Status: Draft`.
5. Stop. Do not plan or write code. Tell the human: approve the spec, then start a fresh session to build from it.
