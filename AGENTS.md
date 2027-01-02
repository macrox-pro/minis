# AGENTS.md

`@macrox-pro/minis`: TypeScript + React UI Kit and SDK for Mini Apps (mobile + desktop/PWA) built on `@unibridge/react`.

Add rules only after real failures. Retire ineffective rules.

## Working agreement

- Write repository files, plans, comments, commits and PRs in English. Speak to the owner only in Russian.
- Check root `AGENT_STOP` before work and between steps. Halt immediately if present. Read `PROGRESS.md`, check `git status --short`, then load relevant guidance below.
- Follow the owner’s approved task. Repository precedence is this file, then `docs/agents/`, then templates and examples. Classify work in [workflow](docs/agents/workflow.md). Read matching untracked `.agent-runs/plans/` and any matching shared specs in `docs/plans/tasks/`.
- **Briefs Require a Goals File.** Every brief must reference a dated goals file at `.agent-runs/plans/<YYYY-MM-DD>-<slug>.goals.md` containing the goal, acceptance criteria, constraints, verification and out-of-scope. The owner rejects any brief without this file.
- Preserve unrelated changes. Never bypass hooks, overwrite others’ work or run destructive Git commands. Commit, push or publish only with explicit authorization.

## Before coding

- **No Unapproved Scope.** Require approval for new or renamed components, variants, tokens, public APIs and names. Follow [catalog-first refinement](ARCHITECTURE.md). Each component row needs its own approved spec. Scoped fixes stay within it. Public export or runtime dependency changes require an ADR and explicit owner approval.
- **Verify Before Claiming.** Check APIs, versions and configuration against installed types, official docs or live output. Ask the owner about unclear requirements, references, tokens, platform behavior or unresolved facts. Pause only dependent work.
- **Prefer native behavior.** Try existing primitives first. Before emulating platform behavior with selectors, ordering rules, state machines or constants, reproduce the gap in a real browser or host. Compare simpler options and show the owner any required trade-off before coding. Ordinary local helpers and constants follow Maintainability and Naming.
- **Confirm Bug Fixes Before Coding.** When a developer finds a bug, pause that fix. Send the analyst reproduction, expected and actual results, suspected `file:line`, options with trade-offs and regression scope. Wait for confirmation and agreement on the fix. The lead decides if the analyst is unavailable or there is disagreement.
- **Argue Recommendations.** When recommending a decision, state criteria, compare at least three viable options when available (explain fewer), cite evidence, weigh risks and justify the choice.
- **Validate UX Before Building.** For interaction changes, follow the [visual benchmark, UX map and browser checks](docs/agents/component-authoring.md). Contested UX needs two independent reviews and owner approval before coding.
- **Parallelize When Useful.** Split independent, file-disjoint work among eligible workers with explicit ownership and acceptance criteria. Coordinate shared contracts, integration, verification and review centrally.

## Verification

Use Corepack Yarn 4.19.0 with `node-modules`. On Corepack permission errors prefix commands with `COREPACK_HOME=/tmp/corepack COREPACK_ENABLE_DOWNLOAD_PROMPT=0`.

Follow [scope checks and retry limits](docs/agents/harness.md). Implementation requires `yarn format` then `yarn verify`, exit 0, zero warnings and evidence for every criterion. Update `docs/llms.txt` for public API, behavior or token changes. Update `PROGRESS.md` only when project status changes.

- **Layout by Rules.** Never launch a browser, CUA or browser automation to discover layout or sizing behavior. Derive and verify layout from CSS/Tailwind utilities, design tokens, size/spacing rules, DOM math and unit assertions. Run rendered browser checks only when the task explicitly requires them or a rendered interaction cannot be verified from rules; never use browsers for trial-and-error.

## Architecture invariants

- **Icons Stay Outside UI Components.** No icon dependency or icon exports in `packages/minis`. Callers supply content icons via `ReactNode`. Use `@tabler/icons-react` only in Docs, Playground and stories. Allow private defaults only for component-owned affordances under [ADR 0022](docs/decisions/0022-no-icons-in-ui-package.md).
- **No `cn build` in `packages/minis`.** Keep runtime `createCn` / `createTwMerge` from `cn/config` and `createTV({ twMerge })` from `tailwind-variants/lite` in `src/lib/cn.ts`.
- Imports follow the acyclic DAG in [ARCHITECTURE.md](ARCHITECTURE.md): higher layers may import lower layers only; UI peer imports are allowed only when approved and acyclic.
- In `packages/minis/src/`, place standalone algorithms in `lib/` and extracted React hooks in `hooks/use-*.ts`, even with one caller. Keep JSX, recipes and prop wiring in `components/ui/`.
- **Shared Names:** Name shared internals for their common responsibility or established domain family, not their first consumer. Keep the abstraction as narrow as its actual callers require; keep one-consumer composition local. Update callers, tests, and docs when extracting or renaming. See [component authoring](docs/agents/component-authoring.md).
- Core components and primitives stay **router-agnostic**; router integrations live under `src/navigation/` as optional subpath entries (primary: `@macrox-pro/minis/router-tanstack`).
- Style every component with tailwind-variants recipes through `src/lib/cn.ts`: `import { tv } from '../../lib/cn'` (relative to `src/components/ui/`; `defineVariants` for slot recipes). Never import `tailwind-variants`, `tailwind-merge`, or `clsx` directly.
- Keep Tailwind utilities literal at their point of use. Do not extract class strings or fragments into standalone constants or lookup objects. Reuse a compatible component or compose complete recipes.
- Component reuse requires rendering the compatible component in JSX.
- Sort Tailwind classes with Prettier (`prettier-plugin-tailwindcss`, ADR 0007). Do not reorder class strings by hand.
- Use React 19 direct `ref` props (`React.ComponentProps<'...'>`), `data-slot="<part>"` attributes, and kebab-case component filenames (`shadcn/ui` v4 convention).
- No explicit `any` or `console` in library source. See `.oxlintrc.json`.

## Maintainability

- Inline a simple calculation only when it has one call site. Reuse a local constant when the same result is needed more than once in one scope.
- Share a helper when multiple callers need the same calculation or rule, even if it is a single expression. Check callers first. Keep single-use functions when they isolate a distinct algorithm or require stable callback identity.
- Bound repeated lookups, DOM measurements, and allocations by rendered items; support optimization claims with a call count or reproducible measurement.
- **No Unnecessary Delays.** Do not add debounce/settle timers, artificial waits or timed gates unless required or justified by business behavior. Every intentional delay must be overridable by callers and its default defined in one shared place, never duplicated across files. Tests assert event/state transitions without sleeps.
- Test distinct approved behavior at its owning layer. Never keep obsolete code to satisfy tests. See [test economy](docs/agents/stories-and-tests.md).

## Naming

The package is the namespace. Use one noun for a component (`Split`), `use` plus a noun for a hook (`useSplit`), one verb for an action (`select`). Props name the slot (`list`, `detail`, `empty`), not the implementation. Use domain terms such as `CalendarStrip` and `ProseList`. A locked name stays verbatim in every channel, including Russian chat — never translate or transliterate it. Do not add `Helper`, `Manager`, `Utils`, `Data`, or `Info`. Do not prefix new exports with `Minis`. Do not rename an export that is already published.

## Read next

| When                        | Read                                                                                                                                           |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope and review            | [Workflow](docs/agents/workflow.md), [progress](PROGRESS.md), [goals](docs/plans/ROADMAP.md)                                                   |
| Verification or uncertainty | [Harness](docs/agents/harness.md), [source hierarchy](docs/agents/anti-hallucination.md)                                                       |
| Product or architecture     | [Vision](CONCEPTION.md), [architecture](ARCHITECTURE.md), [decisions](docs/decisions/)                                                         |
| API or tokens               | [SDK index](docs/llms.txt), [styling](docs/agents/styling-and-tokens.md)                                                                       |
| UI work                     | [Catalog](docs/components/README.md), [authoring](docs/agents/component-authoring.md), [component spec](docs/plans/component-spec-template.md) |
| Docs or Playground          | [Docs and Playground](docs/agents/docs-and-playground.md), [SDK index](docs/llms.txt)                                                          |
| Tests or stories            | [Stories and tests](docs/agents/stories-and-tests.md)                                                                                          |
| Other implementation        | [Task template](docs/plans/task-template.md)                                                                                                   |
