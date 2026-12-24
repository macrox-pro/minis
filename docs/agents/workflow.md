# Agent workflow

Start with [AGENTS.md](../../AGENTS.md). Identify the requested outcome, existing changes and applicable contract. Use the strictest applicable row when work spans categories. A documentation change that proposes a new API still needs product approval.

## Choose the task path

| Task                                   | Plan                                                                   | Approval before implementation      | Evidence                                                 |
| -------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------- | -------------------------------------------------------- |
| Read-only research or review           | None                                                                   | None for inspection                 | Source locations, findings and limits                    |
| Documentation or agent rules           | Brief checklist in the session                                         | Resolve ambiguous decisions         | Scoped checks in [harness](harness.md)                   |
| Bug fix                                | Short local plan with reproduction                                     | Confirm any contract change         | Regression test and full verification                    |
| Refactor                               | Local plan preserving behavior                                         | Confirm behavior changes            | Full verification and comparison with existing behavior  |
| New UI component or UI contract change | Full [component spec](../plans/component-spec-template.md) in the plan | Explicit owner approval of the spec | Stories, unit and accessibility tests, full verification |
| Architecture change                    | Local plan and ADR                                                     | Explicit owner approval             | Decision evidence and full verification                  |

For any component edit, identify the approved spec covering the affected behavior. An existing approved spec suffices for a fix within that contract. If missing, request it. Apply the [authoring rules](component-authoring.md), [style rules](styling-and-tokens.md) and [test rules](stories-and-tests.md) as relevant. Public export changes and runtime dependencies require an ADR and owner approval.

## Plan and approve

1. Read [progress](../../PROGRESS.md) and the relevant [goal](../plans/ROADMAP.md). Match the task by ID or scope. A roadmap item or pending approval is never permission to build.
2. Use `.agent-runs/plans/<id>-<slug>.plan.md` in the current checkout for local plans. Create the directory as needed. Use the [task template](../plans/task-template.md) or the component spec. Keep the plan in English and outside Git. No editor-specific store is required.
3. A shared spec under `docs/plans/tasks/<id>-<slug>.md` is optional. Use it when a review or another checkout needs a tracked contract. Keep the approved scope and criteria aligned. Local plans do not travel with a clone or worktree. If a required plan is missing, reconstruct it from the approved spec or request missing decisions before coding.
4. Name files, public names, behavior, edge cases, exclusions, risks and acceptance evidence. Number implementation todos in order. Give each behavior its own todo followed by its test. Separate each doc edit, route and story. End with separate `yarn format` and `yarn verify` todos. Mark a todo complete only with its named evidence.
5. Record required owner approval and the exact scope in the plan or shared spec. A changed scope returns to planning. A missing decision blocks only the affected work.

## Execute and review

`proposed → planned → building → evaluating → done`

- **Planner** establishes the contract and resolves open questions. **Builder** works through the approved todos and collects [verification evidence](harness.md). Keep unrelated cleanup out of the diff.
- **Independent review**, when available and authorized, uses a fresh context. The evaluator reads the contract, diff and verification output, records evidence for each criterion and leaves code untouched. Parallel builders use separate worktrees and disjoint files.
- **Single agent** performs a separate self-review against the contract after implementation. Label it self-review. If independent review was explicitly required, leave the task in `evaluating` until that review occurs.
- **Verdict** defaults to FAIL until every criterion has evidence. A failed check or review enters `failed` and returns to building within the [retry limit](harness.md). Missing decisions enter `blocked`. Escalate exhausted retries to the owner. Resume from `planned` after the decision. Root `AGENT_STOP` halts all work immediately.
- **Done** requires the checks for the selected task path and a passing review where applicable. Read-only work ends with findings in chat.

## Handoff

Record scope, changed files, checks and results, open decisions and the next step in the local plan or shared spec when handing off unfinished work. Identify the review mode. Use approved names verbatim.

Update `PROGRESS.md` only when project status changes. Keep current work under Now and add the PR link once available. Move merged work to Done with the outcome and merged PR. Keep goals in `docs/plans/ROADMAP.md`. Cite repository paths, PR URLs and repository decisions only in status entries. Omit local paths, agent IDs and branch names. Research and routine edits without a status change need no entry.

## Task file cleanup

After successful verification and merge or owner acceptance, remove the corresponding optional shared task file in the next authorized change. Keep durable decisions in ADRs. Never commit local plans.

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
