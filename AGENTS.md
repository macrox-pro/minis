# AGENTS.md

`@macrox-pro/minis`: TypeScript + React UI Kit and SDK for Mini Apps (mobile + desktop/PWA) built on `@unibridge/react`.

Keep this file short and high-signal. Add a rule only after a real failure; delete rules that no longer prevent failures. Detailed guidance lives in the topic docs under "Read next".

## Language Rules (Hard)

- All repository files, docs, specs, plans, code comments, commit messages, and PR text MUST be in **English**.
- Communicate with the human owner in **Russian** only. Never write Russian into the repository.

## Non-Negotiable Boundaries (Hard)

- **No Unrequested Components:** Never invent, scaffold, or sneak in UI components, variants, or design tokens not explicitly requested in an approved task spec. `packages/minis/src/components/ui/` grows strictly one explicit task at a time.
- **Stop and Ask:** If visual references, variant names/values, token semantics, platform UX behavior, or external APIs are missing or ambiguous, stop and ask the human before writing code.
- **Verify Before Claiming:** Never guess package versions, APIs, or configs. Verify against installed `node_modules` types, official docs/`llms.txt`, or live command output.
- **No `cn build` in Library:** `packages/minis` uses runtime `import { cn, twMerge } from 'cn'` and `createTV({ twMerge })` from `'tailwind-variants/lite'`. Never run `cn build` inside the library package.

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
- Use `src/lib/cn.ts` (`cn`, `tv`, `defineVariants`) for all styling. Never import `tailwind-merge`, `clsx`, or default `tailwind-variants` directly.
- Use React 19 direct `ref` props (`React.ComponentProps<'...'>`), `data-slot="<part>"` attributes, and kebab-case component filenames (`shadcn/ui` v4 convention).
- Do not add runtime dependencies without an ADR in `docs/decisions/`. Do not use `any` or `console` in library code.
- `vite-plugin-dts` does not work with TypeScript 7; emit `.d.ts` via `tsc --emitDeclarationOnly -p tsconfig.build.json`.
- Keep Yarn `npmMinimalAgeGate` enabled (24h supply-chain quarantine).

## Naming

The package import is the namespace. New public names stay short: one noun for a component (`Split`), `use` plus a noun for a hook (`useSplit`), one verb for an action (`select`). Props name the slot (`list`, `detail`, `empty`), not the implementation. Do not add `Helper`, `Manager`, `Utils`, `Data`, or `Info`. Do not prefix new exports with `Minis`. Do not rename an export that is already published.

## Plans

Durable plans live in git under `docs/plans/`:

| Path                              | Role                                                                     |
| --------------------------------- | ------------------------------------------------------------------------ |
| `docs/plans/ROADMAP.md`           | Goal list                                                                |
| `docs/plans/tasks/<id>-<slug>.md` | Build contract (from `task-template.md` or `component-spec-template.md`) |
| `PROGRESS.md`                     | In-flight status                                                         |

Cursor plan cards (for example under `/opt/cursor/artifacts/plans/`) are ephemeral UI for planning mode only. Do not treat them as the project home for a plan. Never commit Cursor plan artifacts. After the design is clear, write or update the task file in `docs/plans/tasks/` — that file is the contract the builder and evaluator follow.

A task is written in English before code. It names the files, the public names, the behavior, the corner cases, and what is out of scope. An agent does not invent a missing behavior. Segment the work as one behavior per acceptance criterion; the matching test is named in the test list. `yarn format` and `yarn verify` stay last.

Criteria are segmented. One criterion is one behavior, one doc edit, or one demo surface. Name the test for that behavior in the test list. A sentence with two behaviors is two criteria. `yarn format` and `yarn verify` are separate and last.

Execution follows the graph in `docs/agents/workflow.md` and the loop in `docs/agents/harness.md`. Do not skip the approval gate. Do not mark a criterion done without the evidence it names.

## Working Loop (Summary)

1. Read `PROGRESS.md` and the active task file under `docs/plans/tasks/` (from `docs/plans/task-template.md`, or `docs/plans/component-spec-template.md` for UI components).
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
