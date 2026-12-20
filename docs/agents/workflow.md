# Agent Workflow (Graph)

The human owner sets a task. Agents plan, build, and evaluate it. Each active task is a
file in `docs/plans/tasks/<id>-<slug>.md`:

- Non-UI work: copy `docs/plans/task-template.md`.
- UI components: copy `docs/plans/component-spec-template.md`.

The Project plan lives in the Cursor Project Agent Store under `plans/` (not
`artifacts/plans/`). Optional committed task files use `docs/plans/tasks/<id>-<slug>.md`.
The builder and evaluator read the Project plan and any active task file, not the chat
history.

## Task state graph

```text
proposed -> planned -> building -> evaluating -> done
                ^          |            |
                |          v            v
                +------ blocked <--- failed (attempt < 2)
                           |
                           v
                      escalated (human decides)
```

| State               | Entered when                                           | Exit rule                                          |
| ------------------- | ------------------------------------------------------ | -------------------------------------------------- |
| proposed            | Human writes the goal                                  | Planner produces the plan                          |
| planned             | Plan has scope, acceptance criteria, test list, risks  | Builder starts                                     |
| building            | Builder works on one task                              | Builder runs `yarn verify` green, writes handoff   |
| evaluating          | Evaluator starts with fresh context                    | Every acceptance criterion has evidence            |
| failed              | Evaluator rejects (default verdict)                    | Back to building, attempt +1                       |
| blocked / escalated | Attempt cap reached, missing decision, or `AGENT_STOP` | Human decision recorded in the task file           |
| done                | Evaluator passes and `yarn verify` exits 0             | Human merges or commits; then delete the task file |

The default evaluator verdict is FAIL. It passes only with evidence per criterion.

## UI component path

UI work still runs the component DAG inside the same task file states. Fill every section of
`docs/plans/component-spec-template.md` before code. Ambiguous design, new tokens, or new
runtime deps wait at the human approval gate.

```text
Spec Intake ──▶ Research & Ref Check ──▶ Contract & Variants Plan ──▶ [Human Approval Gate]
                                                                               │
                                                                               ▼
Done (delete task file) ◀── Verification (`yarn verify`) ◀── Docs & Exports ◀── Stories & Tests ◀── Implementation
                                       │
                                       ▼ (failed, attempt < 2 -> back to Implementation)
                              Blocked / Escalated (attempt >= 2, ambiguity, or AGENT_STOP)
```

## Plan todos

A plan's todo list is the build order. Each todo is one outcome.

- One behavior, then the next todo is the test for that behavior.
- One doc file, or one section when the file would otherwise mix two facts.
- One route or one story.
- `yarn format` is its own todo. `yarn verify` is the last todo.
- Do not put implementation and its test in the same todo. Do not put docs in the same todo as code.

Write the numbered todo list in the Project plan under Agent Store `plans/`. If a
`docs/plans/tasks/` file exists for the same work, keep them aligned; the Project plan is
the drafting home. The builder runs the graph above one todo at a time. The loop in
`docs/agents/harness.md` applies inside the implementation todos. A todo with no named
evidence stays open.

## Roles and model tiers

Model names change quickly. The repo defines tiers; the human maps tiers to models.

| Role       | Tier                                                              | Reads                                                             | Writes                                               |
| ---------- | ----------------------------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------- |
| Planner    | Strongest reasoning model                                         | CONCEPTION, ARCHITECTURE, ROADMAP, `docs/llms.txt`, platform docs | Task file: scope, criteria, test list, risks         |
| Builder    | Fast, strong coding model                                         | Task file, relevant source                                        | Code, tests, stories, `docs/llms.txt`, `PROGRESS.md` |
| Evaluator  | Strong model from a different family when possible, fresh context | Task file, diff, `yarn verify` output                             | Verdict and evidence in the task file                |
| Researcher | Fast model with web access                                        | Official docs, `llms.txt`, npm metadata                           | Verified notes with source URLs                      |

Rules:

- The builder never evaluates its own work. The evaluator never edits code.
- Planner output is a contract: the builder may not widen scope. A needed change goes back to the planner.
- Use the strongest tier for ambiguous design and review, the fast tier for well-specified edits.
- Parallel builders need separate git worktrees and disjoint file sets.

## Task file cleanup

After a plan (or a single task) is implemented, `yarn verify` is green, and the change is
merged (or the human accepts it), **delete** the corresponding `docs/plans/tasks/<id>-*.md`
files in the same follow-up commit. Durable history lives in git, `PROGRESS.md`, ROADMAP
Done sections, and ADRs — not in finished task files. Do not leave `State: done` stubs in
the tree.

## Decisions

Accepted architecture choices live in `docs/decisions/NNNN-slug.md`. The file shape matches
unibridge `docs/decisions/`:

- `Status: accepted` (or a later status when a decision is superseded).
- `Context:`, `Decision:`, and `Consequences:` as labeled sections. Use `##` headings only
  when the body is too long for those labels.
- Optional `Alternatives rejected:`.
- A dated `## Update (YYYY-MM-DD)` when the decision changes without a new number.

Write an ADR before adding a runtime dependency, changing a public export, or locking a
toolchain fork. One decision per file. State the Minis decision. When the choice comes from
unibridge, name that ADR by number and link. Do not copy an unibridge ADR that does not
apply here (compile-time platform flags, storage features, signed-payload verification);
record the boundary instead, as in ADR 0005. Do not renumber an existing file. Extend the
next number. List the set in `docs/llms.txt`.

Unibridge `docs/agents/workflow.md` and `docs/agents/harness.md` are the source for this
graph, the roles, and the verify loop. Minis keeps the UI component path and the plan-todo
rules in this file because unibridge has no component catalog.

## Handoff

Each session ends by updating `PROGRESS.md`: what changed, what is verified, what is next,
open questions. A new session starts by reading `AGENTS.md`, `PROGRESS.md` and its task file,
not by relying on chat history.

Names in handoffs, plans, and task files use the domain's specific term, never a literal
translation of the description; a locked name stays verbatim (`CalendarStrip`, not
`HorizontalCalendar`; `ProseList`, not `ArticleList`).
