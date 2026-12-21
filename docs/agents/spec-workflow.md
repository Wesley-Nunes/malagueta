# Spec-Driven Workflow

This is the required path for significant features. It exists because implementing before a spec produces horizontal PRs, reverse-engineered tickets, and granularity arguments after the code already exists.

## When it applies

Use it for a new user-facing slice, a cross-layer change, a new domain behavior, or anything whose design is not obvious. A small fix that stays in one layer may skip it. When in doubt, use it.

## Grilled features

A grill session stress-tests a design that already exists; it is not a discovery session. Use it when the domain shape is uncertain enough that implementation would otherwise guess.

Requirements:

1. **The owner provides an initial DDD draft before the session.** It states the feature's domain vocabulary, aggregates and invariants, boundaries, lifecycle and open questions. The draft may be a message or a document under `docs/`. If it is missing, stop and ask for it; do not grill.
2. **The session records decisions in `docs/`.** Accepted vocabulary goes to `docs/GLOSSARY.md`; hard-to-reverse decisions go to `docs/adr/`. The grill does not end with decisions that live only in chat.
3. **The grill covers these in order, when applicable:**
   1. **Database design** — schema, ownership, constraints, migrations and rollback for persisted data.
   2. **UI/UX design** — screens, states and the visual contract in [`design/AGENTS.md`](../../design/AGENTS.md).

After the grill, continue the normal workflow in this order: `to-spec` → `to-tickets` → `implement-spec`. The DDD draft, the glossary/ADRs and the database/UI decisions are inputs to `to-spec`; they do not replace it.

## Artifacts

| Artifact           | Where                                              | Produced by     |
| ------------------ | -------------------------------------------------- | --------------- |
| Spec               | GitHub issue, `ready-for-agent`                    | `to-spec`       |
| Tickets            | GitHub issues, native blockers, `ready-for-agent`  | `to-tickets`    |
| Integration branch | Git branch from `staging`, pushed to GitHub          | `implement-spec` |
| Pull request       | GitHub, from the integration branch, closes spec/tickets | `implement-spec` |

Agents never merge pull requests or push directly to `main` or `staging`. The pull request is the review surface; a human merges it.

The spec is not an ADR and not a glossary. ADRs record hard-to-reverse decisions; the glossary records vocabulary. Both are inputs to the spec.

## 1. `to-spec`

Inputs: the conversation, `docs/PROJECT.md`, `docs/GLOSSARY.md`, `docs/adr/`, and the codebase.

- Explore the current state of the code. Use the glossary vocabulary and respect existing ADRs.
- Sketch the testing seams at the highest possible point. Prefer existing seams; fewer is better. Confirm the seams with the user before writing.
- Do not interview the user; synthesize what is already known.
- Write the spec with: Problem Statement, Solution, User Stories (long, numbered), Implementation Decisions, Testing Decisions, Out of Scope, Further Notes.
- Publish it as a GitHub issue with `ready-for-agent`.
- Avoid file paths and code snippets that will go stale. Inline a snippet only when it encodes a decision more precisely than prose (state machine, schema, type shape) and note that it came from a prototype.

## 2. `to-tickets`

Inputs: the spec issue.

- Read the spec and its comments.
- Look for prefactoring that makes the change easy, and sequence it first.
- Break the work into tracer-bullet vertical slices:
  - each cuts through every layer needed for the behavior;
  - each is demoable or verifiable on its own;
  - each fits one fresh context window.
- Give each ticket its native blocking edges. A ticket with no blockers can start immediately.
- Wide refactors are the exception: expand, migrate in batches, contract.
- Present the numbered breakdown with title, blocked by, and what it delivers. Ask whether the granularity and blocking edges are right. Iterate until approved.
- Publish one issue per ticket in dependency order. Apply `ready-for-agent`. Do not close or modify the spec issue.

## 3. `implement-spec`

Inputs: the spec and the ticket graph.

- Create an integration branch from `staging` and push it. Open a draft pull request against `staging` as soon as the branch has a commit; do not wait until the end. Do not merge the pull request.
- For each frontier ticket, start a fresh implementer subagent in its own worktree and branch based on the integration branch.
- The implementer calls the `tdd` skill, implements the ticket, merges the integration branch tip into its branch, and reports.
- Push the implementer's branch and open a pull request from it into the integration branch for review. Integrate it into the integration branch only after that review is approved; never merge the integration branch into `staging` yourself.
- Recompute the frontier and start newly unblocked implementers.
- After all tickets, call `code-review` on the integration branch and fix the findings in one fresh implementer.
- Mark the pull request ready for review, clean up worktrees, and resolve tickets the way the tracker closes work. Closing a ticket that the pull request closes happens when the human merges, unless the tracker supports closing on PR creation.
- Assign the pull request to `@Wesley-Nunes-Agents`. When it is ready for human review, apply the `ready-for-human` label and request review from `@Wesley-Nunes`.

## Failure modes this prevents

- **Spec-less implementation:** code exists, then a spec is written to justify it. The spec comes first.
- **Horizontal slices:** one change for schema, one for API, one for UI. Each ticket delivers end-to-end behavior.
- **Reverse-engineered tickets:** tickets created from code rather than from the spec.
- **Bundled PRs:** domain, docs, UI and design contracts in one change. Each ticket is a narrow vertical slice.
- **Granularity arguments after the fact:** the spec and ticket review settle the slice size before implementation.

## Related docs

- [`docs/agents/issue-tracker.md`](issue-tracker.md)
- [`docs/agents/triage-labels.md`](triage-labels.md)
- [`docs/agents/domain.md`](domain.md)
