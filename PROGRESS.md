# PROGRESS

In-flight work only. Goals live in `docs/plans/ROADMAP.md`.

## Now

- **Component catalog.** Branch `cursor/component-catalog-9456`, PR https://github.com/macrox-pro/minis/pull/7. Decision analytics under `docs/components/` (Typography first) — not a locked API.
- **Theme provider.** Branch `cursor/theme-provider-gaps-739d`, PR https://github.com/macrox-pro/minis/pull/6. Full theme-provider test suite (`minis-provider.test.tsx`, `theme.test.ts`, `tokens.test.ts`), `MinisProvider` surface-sync refactor, Storybook `Auto` probe, playground status readout, ADR 0006 update. (Also reachable from the catalog branch history until #6 lands.)
- **Decisions and Prettier.** Branch `cursor/decisions-and-prettier-b56d`. Unibridge ADR shape, Minis ADRs 0005–0007, `prettier-plugin-tailwindcss`.
- **Adaptive split.** Project plan: Agent Store `plans/split-navigation.plan.md` (not `artifacts/plans/`). Waiting on human approval to build. No code yet.

## Not started

- **UI components.** `packages/minis/src/components/ui/` contains `.gitkeep` only.

## Done

- **Task template.** Merged in https://github.com/macrox-pro/minis/pull/3. `docs/plans/task-template.md` and `docs/plans/tasks/`. Plan files stay out of git.
- **Planning rules.** Merged in https://github.com/macrox-pro/minis/pull/2. Segmented plan todos, short names, Loop/Graph. Plan files are not committed.
- **Foundation.** Merged in https://github.com/macrox-pro/minis/pull/1. `yarn verify` was green: format, lint, package build, typecheck, 13 tests, Storybook build, playground build.
