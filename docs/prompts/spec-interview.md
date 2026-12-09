# Spec interview

I want to build: {{one-paragraph idea}}

Interview me to produce a spec. Rules:
- Ask one question at a time, most decision-relevant first. Max 12 questions.
- Cover: users and tenants, data (fields, ownership, retention), API surface, UI, failure modes, security implications, non-goals, acceptance criteria.
- When an answer is vague, propose a concrete default and ask me to confirm.
- Stop when you could write acceptance criteria a tester could execute.

Then write `docs/specs/<NNNN>-<slug>.md` from `docs/specs/TEMPLATE.md` with: Goal, Non-goals, Users, Data model, API (verb, route, request, responses), UI, Acceptance criteria (Given/When/Then, numbered), Open questions.
