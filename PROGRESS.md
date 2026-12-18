# PROGRESS

In-flight work only. Goals live in `docs/plans/ROADMAP.md`.

## Now

- **Catalog taxonomy.** Branch `cursor/catalog-taxonomy-a-d0be`, PR https://github.com/macrox-pro/minis/pull/8. Purpose-first groups locked in `docs/components/README.md` (nine groups, customization, one UI/UX). Section, Vertical Timeline, and horizontal calendar are named candidates only. No component code.
- **Theme provider.** Branch `cursor/theme-provider-gaps-739d`, PR https://github.com/macrox-pro/minis/pull/6. Full theme-provider test suite (`minis-provider.test.tsx`, `theme.test.ts`, `tokens.test.ts`), `MinisProvider` surface-sync refactor, Storybook `Auto` probe, playground status readout, ADR 0006 update. Not on `main` yet.
- **Adaptive split.** Project plan: Agent Store `plans/split-navigation.plan.md` (not `artifacts/plans/`). Waiting on human approval to build. No code yet.

## Not started

- **UI components.** `packages/minis/src/components/ui/` contains `.gitkeep` only.

## Done

- **Component catalog analytics.** Merged in https://github.com/macrox-pro/minis/pull/7. `docs/components/` decision analytics, Typography first. Group taxonomy was not locked in that PR.
- **Decisions and Prettier.** Merged in https://github.com/macrox-pro/minis/pull/5. Unibridge ADR shape, Minis ADRs 0005–0007, `prettier-plugin-tailwindcss`.
- **Task template.** Merged in https://github.com/macrox-pro/minis/pull/3. `docs/plans/task-template.md` and `docs/plans/tasks/`. Plan files stay out of git.
- **Planning rules.** Merged in https://github.com/macrox-pro/minis/pull/2. Segmented plan todos, short names, Loop/Graph. Plan files are not committed.
- **Foundation.** Merged in https://github.com/macrox-pro/minis/pull/1. `yarn verify` was green: format, lint, package build, typecheck, 13 tests, Storybook build, playground build.
