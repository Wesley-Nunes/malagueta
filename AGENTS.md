# AI Agent Instructions

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project Context

Before implementing changes, understand the relevant domain concepts and existing application architecture.

## Development Workflow

### Spec-Driven Development

AI agents MUST follow Matt Pocock's Spec-Driven Development Skills when planning and implementing significant features.

- Use the skills available in the project environment.
- Follow the workflow and instructions defined by those skills.
- Do not bypass the specification process for significant features.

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

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
