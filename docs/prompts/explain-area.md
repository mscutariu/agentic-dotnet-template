# Explain an area of the code

Area: {{folder, feature, or flow, e.g. "how a request gets its tenant"}}

Explain for an experienced .NET/Angular engineer new to this repo:
1. Entry points and the call path (file:line), as a numbered list.
2. Data touched (tables, entities, DTOs).
3. Invariants the code relies on (tenant, auth).
4. Where tests for this live and what they cover; gaps.
5. The three things most likely to break if changed.
Max 40 lines. Cite file paths for every claim.
