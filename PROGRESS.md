# PROGRESS

In-flight work only. Goals live in `docs/plans/ROADMAP.md`.

## Now

- **Task files.** Branch `cursor/task-template-c59b`. Add `docs/plans/task-template.md` and `docs/plans/tasks/`, matching `@unibridge` workflow. Cursor plans stay out of git; approved work becomes a task file.

## Not started

- **Adaptive split navigation.** Next roadmap goal. After the Cursor plan is approved, write `docs/plans/tasks/<id>-adaptive-split.md` from `docs/plans/task-template.md`. No UI components in that task.
- **UI components.** `packages/minis/src/components/ui/` contains `.gitkeep` only.

## Done

- **Planning rules.** Merged in https://github.com/macrox-pro/minis/pull/2. Segmented plan todos, short names, Loop/Graph. Plan files are not committed.
- **Foundation.** Merged in https://github.com/macrox-pro/minis/pull/1. `yarn verify` was green: format, lint, package build, typecheck, 13 tests, Storybook build, playground build.
