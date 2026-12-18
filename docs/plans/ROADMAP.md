# ROADMAP

Goals only. What is in flight lives in `PROGRESS.md`. Detailed plans live in this Cursor
Project Agent Store under `plans/` (not in git). Optional build task files use
`docs/plans/task-template.md` → `docs/plans/tasks/` (UI: `component-spec-template.md`).

## Direction

1. **Adaptive split navigation.** One URL tree for list and detail. Narrow width is a stack. Width at or above 840px shows list and detail together. Host back follows that mode. `MinisProvider` stays the theme shell. No UI components are added for this goal.
2. **UI components, one at a time.** `packages/minis/src/components/ui/` stays empty until an explicit task supplies the reference and the spec in `docs/plans/component-spec-template.md`. The group taxonomy is locked in `docs/components/README.md` (purpose-first, nine groups). That lock is not a build queue and not a public API. Group analytics stay decision input until a spec is approved (Typography first).
3. **Only when asked.** A second router adapter, gesture transitions, and switching Storybook docgen off `react-docgen` once TypeScript 7.1 is `latest`.
