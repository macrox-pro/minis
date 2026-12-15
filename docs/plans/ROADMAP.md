# ROADMAP

Goals only. What is in flight lives in `PROGRESS.md`. A Cursor plan is created in planning mode
and is not committed. After approval, the planner writes `docs/plans/tasks/<id>-<slug>.md`
from `docs/plans/task-template.md` (or `docs/plans/component-spec-template.md` for UI).

## Direction

1. **Adaptive split navigation.** One URL tree for list and detail. Narrow width is a stack. Width at or above 840px shows list and detail together. Host back follows that mode. `MinisProvider` stays the theme shell. No UI components are added for this goal.
2. **UI components, one at a time.** `packages/minis/src/components/ui/` stays empty until an explicit task supplies the reference and the spec in `docs/plans/component-spec-template.md`.
3. **Only when asked.** A second router adapter, gesture transitions, and switching Storybook docgen off `react-docgen` once TypeScript 7.1 is `latest`.
