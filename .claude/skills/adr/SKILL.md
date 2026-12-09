---
name: adr
description: Draft an Architecture Decision Record from a decision discussion, using the repo template in docs/adr/. Use when a design choice with lasting consequences is made or proposed.
argument-hint: "<decision title>"
disable-model-invocation: true
---

# ADR: $ARGUMENTS

1. Read `docs/adr/` to find the next number and the style of existing ADRs.
2. Copy `docs/adr/0000-template.md` to `docs/adr/<NNNN>-<kebab-title>.md`.
3. Fill Context (forces, constraints), Options (at least 2, with trade-offs), Decision, Consequences (positive and negative), Status `Proposed`.
4. Cite the code or spec that motivates it (file paths). No invented facts: list unknowns as open questions.
5. If the decision changes a rule agents follow, propose the one-line change to `AGENTS.md` or `.claude/rules/` as well. Do not apply it.
6. The Tech Lead sets `Status: Accepted`. You never do.
