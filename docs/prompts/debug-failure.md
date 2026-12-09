# Debug a failure

Failure: {{test name / build error / log excerpt}}

1. Reproduce with the narrowest command (single test filter or single project build). Show the command and output.
2. List up to 3 hypotheses ranked by likelihood, each with the evidence that would confirm or kill it.
3. Check them in order with read-only steps first.
4. Propose the minimal fix and the regression test that would have caught it.
Do not change tests to make them pass. Do not suppress warnings. Stop and ask if the fix touches a gate file or a migration.
