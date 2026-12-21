# AI Agent Instructions

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project Context

Before implementing changes, understand the relevant domain concepts and existing application architecture.

Application code lives under `app/` (routes, components, app-side modules and styles); `domain/` stays framework-agnostic. Follow the structure, styling and file-order rules in [`docs/CODING_STANDARDS.md`](docs/CODING_STANDARDS.md).

## Design

Interface design is governed by [`design/AGENTS.md`](design/AGENTS.md); read it before any design or UI task. The approved visual contract is [`design/DESIGN.md`](design/DESIGN.md), and page specs and exports live under [`design/pages/`](design/pages/). Do not make visual decisions outside that contract.

### Visual verification

Any change that affects the UI MUST be compared against the approved design before the work is considered complete:

1. Run the application at each reference breakpoint.
2. Compare the rendered page with the corresponding frame/export under [`design/pages/exports/`](design/pages/exports/).
3. Fix every visual mismatch in layout, spacing, typography, controls, and copy.
4. Record any intentional deviation in the page spec and get owner approval.

Tests and DOM assertions do not replace this comparison. If the rendered UI does not match the design, the task is not done.

## Development Workflow

### Spec-Driven Development

Significant features MUST follow the spec-driven workflow.

#### Grilled features

A grill session stress-tests a design; it does not discover the domain from scratch. Before a grill starts, the owner MUST provide an initial **DDD draft** of the feature: its domain vocabulary, aggregates and invariants, boundaries, lifecycle and open questions. The draft may live in a message or under `docs/`. If it is missing, stop and ask for it; do not start grilling.

For a grilled feature, the order is fixed:

1. **DDD draft** — provided by the owner and confirmed before the session.
2. **Grill session with docs** — grill the draft and record every accepted decision in `docs/` (glossary and ADRs). The grill MUST cover, in this order:
   1. **Database design**, when the feature persists data.
   2. **UI/UX design**, when the feature has an interface, following [`design/AGENTS.md`](design/AGENTS.md).
3. **`to-spec`** — synthesize the grilled design into a spec and publish it as a GitHub issue with `ready-for-agent`.
4. **`to-tickets`** — break the spec into vertical-slice tickets with native blocking edges, and get the breakdown approved before publishing.
5. **`implement-spec`** — implement the ticket graph on an integration branch, one fresh context per ticket, open a draft pull request, then run `code-review` before marking the PR ready.

For any other significant feature, the order is:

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

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
