# AI Agent Instructions

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project Context

Before implementing changes, understand the relevant domain concepts and existing application architecture.

## Design

Interface design is governed by [`design/AGENTS.md`](design/AGENTS.md); read it before any design or UI task. The approved visual contract is [`design/DESIGN.md`](design/DESIGN.md), and page specs and exports live under [`design/pages/`](design/pages/). Do not make visual decisions outside that contract.

## Development Workflow

### Spec-Driven Development

Significant features MUST follow the spec-driven workflow. The order is fixed:

1. **`to-spec`** — synthesize the agreed problem into a spec and publish it as a GitHub issue with `ready-for-agent`.
2. **`to-tickets`** — break the spec into vertical-slice tickets with native blocking edges, and get the breakdown approved before publishing.
3. **`implement-spec`** — implement the ticket graph on an integration branch, one fresh context per ticket, open a draft pull request, then run `code-review` before marking the PR ready.

Rules:

- No implementation before the spec exists.
- No tickets before the spec exists; never reverse-engineer tickets from code.
- Tickets are vertical slices, not layers. Each must be demoable or verifiable on its own.
- Propose the testing seams in the spec and confirm them with the user before publishing it.
- `docs/GLOSSARY.md` and `docs/adr/` are inputs to the spec, not substitutes for it.
- A small fix that stays in one layer may skip the workflow. When in doubt, use it.

See [`docs/agents/spec-workflow.md`](docs/agents/spec-workflow.md) for the detailed procedure.

### Pull Requests

Agents deliver work through a pull request against `staging` — never against `main`. Agents never merge a pull request and never push directly to `main` or `staging`; a human reviews and merges. Only a human promotes `staging` to `main`. Do not merge a ticket branch into the integration branch locally until its PR has been reviewed.

When an agent opens a pull request:

- Assign it to `@Wesley-Nunes-Agents`.
- When it is ready for human review, apply the `ready-for-human` label and request review from `@Wesley-Nunes`.
- Do not apply `ready-for-human` while checks are failing or the code review is outstanding.

## Documentation

Consult the following documentation when relevant:

| Document                   | Responsibility                                    |
| -------------------------- | ------------------------------------------------- |
| `docs/PROJECT.md`          | Project purpose, domain concepts and architecture |
| `docs/TECH_STACK.md`       | Technologies and development tools                |
| `docs/TESTING.md`          | Testing strategy and conventions                  |
| `docs/CODING_STANDARDS.md` | Implementation and coding conventions             |
| `README.md`                | Installation and development setup                |

Keep documentation consistent with actual project behavior and established decisions.

## Agent skills

### Issue tracker

Issues are tracked as GitHub issues in this repo. See `docs/agents/issue-tracker.md`.

### Triage labels

Five canonical triage roles, using the default label strings. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `docs/GLOSSARY.md` and one `docs/adr/` directory. See `docs/agents/domain.md`.
