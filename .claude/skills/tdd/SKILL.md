---
name: tdd
description: Red-green-refactor loop for one behaviour at a time with test evidence. Use when implementing a change that has acceptance criteria or a bug with a reproducible failure.
argument-hint: "<behaviour or acceptance criterion>"
---

# TDD: $ARGUMENTS

Repeat per behaviour:

1. **Red.** Write one failing test (`Method_Scenario_Expected`). Run only it:
   API: `dotnet test --filter-method "*<TestName>*"`. Client: `cd client && npx vitest run <spec file>`.
   Show the failure output. It must fail for the expected reason (missing behaviour), not a compile error elsewhere.
2. **Stop for review if this is the first test of the task.** Tests are the contract; the human looks before you implement.
3. **Green.** Smallest change that passes. Re-run the same test and show the output.
4. **Refactor.** Only with all tests green. Run the full suite (`dotnet test` or `npm test -- --watch=false`).
5. Next behaviour.

Never edit a test to make it pass unless the test is wrong; if so, say why first.
End with an evidence block: each test name, red output (1 line), green output (1 line).
