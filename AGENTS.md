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

Implementation is done only when `yarn verify` exits `0` with zero warnings and every acceptance criterion in the task spec has concrete evidence (test name or command output). Exit status alone cannot confirm zero warnings. For research and documentation, follow the scoped checks in the harness.

## Architecture Invariants

- Respect the acyclic layer DAG: `styles (tokens)` → `lib (cn/tv)` → `primitives (provider/portal)` → `navigation` → `components/ui`. Never import upward.
- In `packages/minis/src/`, place standalone algorithms in `lib/` and extracted React hooks in `hooks/use-*.ts`, even with one caller. Keep JSX, recipes and prop wiring in `components/ui/`.
- Core components and primitives stay **router-agnostic**; router integrations live under `src/navigation/` as optional subpath entries (primary: `@macrox-pro/minis/router-tanstack`).
- Style every component with tailwind-variants recipes through `src/lib/cn.ts`: `import { tv } from '../../lib/cn'` (relative to `src/components/ui/`; `defineVariants` for slot recipes). Never import `tailwind-variants`, `tailwind-merge`, or `clsx` directly.
- Keep Tailwind utilities literal at their point of use. Do not extract class strings or fragments into standalone constants or lookup objects. Reuse a compatible component or compose complete recipes.
- For component reuse tasks, render the existing component in JSX when its contract fits. Style or recipe sharing does not satisfy component reuse.
- Sort Tailwind classes with Prettier (`prettier-plugin-tailwindcss`, ADR 0007). Do not reorder class strings by hand.
- Use React 19 direct `ref` props (`React.ComponentProps<'...'>`), `data-slot="<part>"` attributes, and kebab-case component filenames (`shadcn/ui` v4 convention).
- Do not add runtime dependencies without an ADR in `docs/decisions/`. Do not use `any` or `console` in library code.
- `vite-plugin-dts` does not work with TypeScript 7; emit `.d.ts` via `tsc --emitDeclarationOnly -p tsconfig.build.json`.
- Keep Yarn `npmMinimalAgeGate` enabled (24h supply-chain quarantine).

## Maintainability

- Inline a simple calculation only when it has one call site. Reuse a local constant when the same result is needed more than once in one scope.
- Share a helper when multiple callers need the same calculation or rule, even if it is a single expression. Check actual callers before extracting for reuse. Keep single-use functions when they isolate a distinct algorithm or require stable callback identity.
- Bound work by the rendered items. Check repeated lookups, DOM measurements and allocations in render and event handlers. Verify an optimization with a call count or a reproducible measurement.
- Every test must catch a distinct regression at its owning layer; do not duplicate the same behavior across lib, hook and component tests. Use table-driven cases for equivalent inputs and merge or remove redundant tests in review. See [stories and tests](docs/agents/stories-and-tests.md).
- Test transitions as well as initial renders. Cover relevant empty, disabled, reordered and shrinking inputs, batched edits and no-op callbacks. Keep valid falsy values distinct from missing state.
- Preserve React 19 ref cleanup, caller event cancellation and existing ARIA links. Test rerender and unmount for subscriptions, timers, observers and changes to shared DOM state.

## Naming

The package import is the namespace. New public names stay short: one noun for a component (`Split`), `use` plus a noun for a hook (`useSplit`), one verb for an action (`select`). Props name the slot (`list`, `detail`, `empty`), not the implementation. Names use the domain's specific term, never a literal translation of the description (`CalendarStrip`, not `HorizontalCalendar`; `ProseList`, not `ArticleList`). A locked name stays verbatim in every channel, including Russian chat — never translate or transliterate it. Do not add `Helper`, `Manager`, `Utils`, `Data`, or `Info`. Do not prefix new exports with `Minis`. Do not rename an export that is already published.

## Working agreement

1. Check for root `AGENT_STOP` before work and between steps. Halt immediately if present. Read `PROGRESS.md`, check `git status --short`, then load only the relevant documents below.
2. Follow the owner's explicit task and approved scope. Within repository guidance this file takes precedence, followed by the relevant shared rules in `docs/agents/`, then templates and examples. Editor rules point to the shared rules. Resolve factual questions against source and installed types. Ask before proceeding on conflicting product decisions.
3. Classify the task using [workflow](docs/agents/workflow.md). Read the matching local plan in `.agent-runs/plans/` and any matching shared spec in `docs/plans/tasks/`. Keep plans out of Git. Respect approval gates and preserve unrelated changes.
4. Follow [verification and retry limits](docs/agents/harness.md). Update `docs/llms.txt` for public API, behavior or token changes. Record handoff only when project state changes.
5. Keep edits within scope. Never overwrite another contributor's work, bypass hooks, or commit, push, or publish without explicit authorization.

## Read next

| When                             | Read                                                                                                                                           |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope, approval, review, handoff | [Workflow](docs/agents/workflow.md), [progress](PROGRESS.md), [goals](docs/plans/ROADMAP.md)                                                   |
| Verification or uncertainty      | [Harness](docs/agents/harness.md), [source hierarchy](docs/agents/anti-hallucination.md)                                                       |
| Product or architecture          | [Vision](CONCEPTION.md), [architecture](ARCHITECTURE.md), [decisions](docs/decisions/)                                                         |
| API or tokens                    | [SDK index](docs/llms.txt), [styling](docs/agents/styling-and-tokens.md)                                                                       |
| UI work                          | [Catalog](docs/components/README.md), [authoring](docs/agents/component-authoring.md), [component spec](docs/plans/component-spec-template.md) |
| Docs or Playground               | [Docs and Playground](docs/agents/docs-and-playground.md), [SDK index](docs/llms.txt)                                                          |
| Tests or stories                 | [Stories and tests](docs/agents/stories-and-tests.md)                                                                                          |
| Other implementation             | [Task template](docs/plans/task-template.md)                                                                                                   |
