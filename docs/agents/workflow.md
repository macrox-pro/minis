# Agent Workflow (Graph)

The human owner sets each task. Agents move work through an explicit state DAG with separated roles. Active task specs live in `docs/plans/tasks/<id>-<slug>.md` (created from `docs/plans/component-spec-template.md` for UI components).

## Task & Component State DAG

```text
Spec Intake ──▶ Research & Ref Check ──▶ Contract & Variants Plan ──▶ [Human Approval Gate]
                                                                               │
                                                                               ▼
Done (delete task file) ◀── Verification (`yarn verify`) ◀── Docs & Exports ◀── Stories & Tests ◀── Implementation
                                       │
                                       ▼ (failed, attempt < 2 -> back to Implementation)
                              Blocked / Escalated (attempt >= 2, ambiguity, or AGENT_STOP)
```

| State                        | Entry Condition                                                       | Exit Rule                                                                                               |
| ---------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **Spec Intake**              | Human provides goal and references                                    | Goal, target layer, and references captured in task file                                                |
| **Research & Ref Check**     | Task file created                                                     | Existing tokens, primitives, and external docs (`llms.txt`, `node_modules` types) verified              |
| **Contract & Variants Plan** | Research complete                                                     | Props, `data-slot` anatomy, `tv` variants, a11y, Unibridge hooks, test matrix, and out-of-scope written |
| **Approval Gate**            | Plan written                                                          | Human approves ambiguous design decisions, new tokens, or new runtime deps                              |
| **Implementation**           | Plan approved                                                         | Code implemented strictly within planned scope and layer DAG                                            |
| **Stories & Tests**          | Implementation compiles                                               | Colocated `*.test.tsx` (unit + a11y) and `*.stories.tsx` (Storybook 11) added                           |
| **Docs & Exports**           | Stories and tests exist                                               | Public barrel exports updated and `docs/llms.txt` refreshed                                             |
| **Verification**             | All files ready                                                       | `yarn format && yarn verify` exits `0` with zero warnings and per-criterion evidence                    |
| **Blocked / Escalated**      | 2 failed attempts on same cause, missing spec detail, or `AGENT_STOP` | Human decision recorded in task file                                                                    |
| **Done**                     | Verification green and evaluator passes                               | Merged/accepted; delete `docs/plans/tasks/<id>-*.md`                                                    |

## Plan todos

A plan's todo list is the build order. Each todo is one outcome.

- One behavior, then the next todo is the test for that behavior.
- One doc file, or one section when the file would otherwise mix two facts.
- One route or one story.
- `yarn format` is its own todo. `yarn verify` is the last todo.
- Do not put implementation and its test in the same todo. Do not put docs in the same todo as code.

The builder runs the graph above one todo at a time. The loop in `docs/agents/harness.md` applies inside the implementation todos. A todo with no named evidence stays open.

## Roles & Model Tiers

Model names change rapidly; map roles to capability tiers:

| Role           | Tier                                                         | Reads                                                                                              | Writes                                                        |
| -------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| **Planner**    | Strongest reasoning model                                    | `CONCEPTION.md`, `ARCHITECTURE.md`, `docs/llms.txt`, `component-spec-template.md`, user references | Task spec (scope, API contract, variants, test matrix, risks) |
| **Builder**    | Fast, strong coding model                                    | Active task spec, targeted source files, scoped `.cursor/rules/*.mdc`                              | Code, stories, tests, `docs/llms.txt`, `PROGRESS.md`          |
| **Evaluator**  | Strong model (fresh context, different family when possible) | Active task spec, git diff, full `yarn verify` output                                              | Pass/Fail verdict + evidence per acceptance criterion         |
| **Researcher** | Fast model with web/GitHub tools                             | Official docs, `llms.txt`, npm metadata                                                            | Verified notes with source URLs                               |

### Role Rules

- The Builder never acts as final Evaluator of its own work on complex tasks; default evaluator verdict is **FAIL** until every criterion has evidence.
- The approved task spec is a contract: the Builder must **not** widen scope, add extra components, or invent unlisted variants. Any needed expansion returns to the Planner.
- Parallel Builders must use separate git worktrees and disjoint file sets.

## Task Cleanup & Session Handoff

- Before ending a session, update `PROGRESS.md` (what changed, what was verified, what is next, open blockers).
- After a task is accepted and merged with `yarn verify` green, **delete** its `docs/plans/tasks/<id>-*.md` file so finished stubs do not pollute agent context. Durable history lives in git, `PROGRESS.md`, `docs/plans/ROADMAP.md`, and ADRs in `docs/decisions/`.
