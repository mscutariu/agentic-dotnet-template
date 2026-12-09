# agentic-dotnet-template

GitHub template for AI-first .NET 10 + Angular work with **Claude Code** (primary agent) and **GitHub Copilot** (second agent).
It implements the [Agentic Development Framework for .NET Tech Leads](https://claude.ai/artifact/Pxo86SWaFM9h5YSayoCkCi). The repo-local summary is [FRAMEWORK.md](FRAMEWORK.md).

What you get:
- Working multi-tenant API slice (`Notes`) + Angular page, 9 API integration tests, 3 client specs.
- One source of truth for both agents (`AGENTS.md`, `.claude/`), with generated Copilot copies kept in sync by CI.
- 7 skills, 6 agents, prompt library, deterministic hooks, pre-commit gate, CI gates, PR checklist.

**Start here:** [docs/agentic-setup.md](docs/agentic-setup.md) explains every agent-related file.

## Use the template
1. **Use this template** on GitHub → new repo → clone.
2. One-time setup:
   ```bash
   git config core.hooksPath .githooks          # G3 pre-commit gate
   node tools/rename.mjs <YourProductName>      # optional: rename "Starter"
   dotnet tool restore && dotnet test
   cd client && npm ci && npm test -- --watch=false && cd ..
   ```
3. Edit `AGENTS.md` → *Product* and *Gotchas*. Run `node tools/sync-agent-config.mjs`.
4. On GitHub: Settings → Rules → Rulesets → New ruleset → **Import a ruleset** → `.github/rulesets/main.json` (G5: PR + 1 approval, checks `agent-config`, `secrets`, `api`, `client`, admin bypass for solo repos). Create labels `agent:t1`, `agent:t2`, `agent:t3`; enable Copilot code review. Rulesets on private repos need GitHub Pro/Team.

## Prerequisites
.NET SDK 10.0.100+, Node 22+, Docker (local SQL Server), Claude Code, Visual Studio 2026 with GitHub Copilot. Optional: gitleaks.

## Run locally
```bash
docker compose up -d                          # SQL Server 2025 on :1433
dotnet ef database update -p src/Starter.Api
dotnet run --project src/Starter.Api          # http://localhost:5080, OpenAPI at /openapi/v1.json
cd client && npm start                        # http://localhost:4200, /api proxied
```
Create data: `POST /api/notes` with header `X-Tenant-Id: 11111111-1111-1111-1111-111111111111` (the client's dev tenant) and body `{"title":"Hello","body":"First note"}`.

## First Claude Code session
```text
claude
> /context all                       # confirm AGENTS.md + CLAUDE.md loaded
> /agents                            # architect, explorer, reviewer, security-reviewer, frontend-reviewer, test-writer
> /spec Tags for notes: tenant-scoped tags, many-to-many with notes, filter notes by tag
```

## Keeping it current
Framework changes land here in the same PR: update `FRAMEWORK.md`, the affected config, then `node tools/sync-agent-config.mjs`. See the changelog in [CHANGELOG.md](CHANGELOG.md).
