# AGENTS.md

`@macrox-pro/minis`: TypeScript + React UI Kit and SDK for Mini Apps (mobile + desktop/PWA) built on `@unibridge/react`.

Keep this file short and high-signal. Add a rule only after a real failure; delete rules that no longer prevent failures. Detailed guidance lives in the topic docs under "Read next".

## Language Rules (Hard)

- All repository files, docs, specs, plans, code comments, commit messages, and PR text MUST be in **English**.
- Communicate with the human owner in **Russian** only. Never write Russian into the repository.

## Non-Negotiable Boundaries (Hard)

- **No Unrequested Components:** Never invent, scaffold, or sneak in UI components, variants, design tokens, APIs, or names. Delivery is **catalog-first refinement**: land the named catalog first, then raise detail across every component together. Each pass covers the whole catalog. A row still needs its own approved specification before it is built. Plan files stay out of git.
- **Stop and Ask:** If visual references, variant names/values, token semantics, platform UX behavior, or external APIs are missing or ambiguous, stop and ask the human before writing code.
- **Verify Before Claiming:** Never guess package versions, APIs, or configs. Verify against installed `node_modules` types, official docs/`llms.txt`, or live command output.
- **No `cn build` in Library:** `packages/minis` uses runtime `createCn` / `createTwMerge` from `'cn/config'` (named kit class groups) and `createTV({ twMerge })` from `'tailwind-variants/lite'`. Never run `cn build` inside the library package.

## Commands

Use Yarn 4 (`yarn@4.19.0`) via Corepack (`nodeLinker: node-modules`).

| Command                                           | Purpose                                                                                                   |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `yarn install`                                    | Install dependencies into `node_modules/`                                                                 |
| `yarn format`                                     | Format with Prettier (run before `yarn verify`)                                                           |
| `yarn verify`                                     | Single done-gate: format check, lint, build packages, typecheck, tests, Storybook build, playground build |
| `yarn test`                                       | Run Vitest against sources (no build required)                                                            |
| `yarn storybook`                                  | Launch Storybook 11 dev server on port 6006                                                               |
| `yarn workspace @macrox-pro/minis-playground dev` | Launch Vite PWA playground                                                                                |

If Corepack fails with a permission error, prefix with `COREPACK_HOME=/tmp/corepack COREPACK_ENABLE_DOWNLOAD_PROMPT=0`.

## Definition of Done

A task is done only when `yarn verify` exits `0` with zero warnings and every acceptance criterion in the task spec has concrete evidence (test name or command output). Passing checks stay concise; always read full failure output before editing.

## Architecture Invariants

- Respect the acyclic layer DAG: `styles (tokens)` → `lib (cn/tv)` → `primitives (provider/portal)` → `navigation` → `components/ui`. Never import upward.
- Core components and primitives stay **router-agnostic**; router integrations live under `src/navigation/` as optional subpath entries (primary: `@macrox-pro/minis/router-tanstack`).
- Style every component with tailwind-variants recipes through `src/lib/cn.ts`: `import { tv } from '../../lib/cn'` (relative to `src/components/ui/`; `defineVariants` for slot recipes). Never import `tailwind-variants`, `tailwind-merge`, or `clsx` directly.
- Sort Tailwind classes with Prettier (`prettier-plugin-tailwindcss`, ADR 0007). Do not reorder class strings by hand.
- Use React 19 direct `ref` props (`React.ComponentProps<'...'>`), `data-slot="<part>"` attributes, and kebab-case component filenames (`shadcn/ui` v4 convention).
- Do not add runtime dependencies without an ADR in `docs/decisions/`. Do not use `any` or `console` in library code.
- `vite-plugin-dts` does not work with TypeScript 7; emit `.d.ts` via `tsc --emitDeclarationOnly -p tsconfig.build.json`.
- Keep Yarn `npmMinimalAgeGate` enabled (24h supply-chain quarantine).

## Naming

The package import is the namespace. New public names stay short: one noun for a component (`Split`), `use` plus a noun for a hook (`useSplit`), one verb for an action (`select`). Props name the slot (`list`, `detail`, `empty`), not the implementation. Names use the domain's specific term, never a literal translation of the description (`CalendarStrip`, not `HorizontalCalendar`; `ProseList`, not `ArticleList`). A locked name stays verbatim in every channel, including Russian chat — never translate or transliterate it. Do not add `Helper`, `Manager`, `Utils`, `Data`, or `Info`. Do not prefix new exports with `Minis`. Do not rename an export that is already published.

## Plans

Do not commit plan files to git. `docs/plans/ROADMAP.md` is the goal list. `PROGRESS.md` is the in-flight list. Both stay in git.

`PROGRESS.md`, `docs/plans/ROADMAP.md`, and other committed docs cite only repository paths, pull request URLs, and decisions that live in the repo. Do not write agent branch names (`cursor/…`), worker ids, or absolute machine paths. An in-flight item states what the work is and links its pull request. A done item states what landed and links the merged pull request. There is no branch field.

Project plans live in this Cursor Project Agent Store under `plans/` (same pattern as Unibridge Project and `plans/project-foundation.plan.md`). Do not leave the active plan only under `artifacts/plans/`.

A plan is written in English before code. It names the files, the public names, the behavior, the corner cases, and what is out of scope. An agent does not invent a missing behavior. The todo list is written in the plan body as a numbered list, one behavior per number. Todos are segmented: one todo is one behavior, one doc edit, or one demo surface; the test for that behavior is the next todo. `yarn format` and `yarn verify` are separate and last.

When a build needs a committed task file (Unibridge-style), create it from `docs/plans/task-template.md` into `docs/plans/tasks/<id>-<slug>.md` (UI components: `component-spec-template.md`). Delete that task file after merge/acceptance.

Execution follows the graph in `docs/agents/workflow.md` and the loop in `docs/agents/harness.md`. Do not skip the approval gate. Do not mark a todo done without the evidence that todo names.

## Working Loop (Summary)

1. Read `PROGRESS.md` and the active Project plan under the Agent Store `plans/` (and any `docs/plans/tasks/` file if one exists).
2. Complete the Research & Contract Plan before coding; wait for human approval on ambiguous specs.
3. Implement strictly within scope, adding unit/a11y tests and Storybook stories.
4. Update `docs/llms.txt` when public exports or tokens change.
5. Run `yarn format && yarn verify`. Fix and re-run at most **2 times per distinct failure cause**; escalate on a 3rd attempt.
6. Halt immediately if `AGENT_STOP` exists at the repository root.
7. Update `PROGRESS.md` before ending the session; delete completed task stubs after merge/acceptance.

## Read Next (Progressive Disclosure)

Load only the document relevant to your current phase:

- `CONCEPTION.md` — Product vision, principles, non-goals, relationship to `@unibridge/react`.
- `ARCHITECTURE.md` — Layer DAG, Tailwind v4 tokens, `cn` + `tailwind-variants/lite`, portals, navigation, build/packaging.
- `docs/llms.txt` — Compact machine-readable index of all SDK exports, tokens, and docs.
- `docs/agents/workflow.md` — Task state DAG, roles, model tiers, cleanup rules.
- `docs/agents/harness.md` — Verification loop, gates, retry caps, escalation.
- `docs/agents/anti-hallucination.md` — Stop-and-Ask triggers, source-of-truth hierarchy, `llms.txt` lookup rules.
- `docs/plans/task-template.md` — Default task file template (non-UI work).
- `docs/plans/component-spec-template.md` — Mandatory spec template before building any UI component.
- `docs/plans/ROADMAP.md` & `docs/decisions/` — Backlog and ADRs.
