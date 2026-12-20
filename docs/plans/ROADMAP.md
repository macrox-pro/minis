# ROADMAP

Goals only. What is in flight lives in `PROGRESS.md`. Optional build task files use
`docs/plans/task-template.md` → `docs/plans/tasks/` (UI: `component-spec-template.md`).

## Direction

1. **Adaptive split navigation.** One URL tree for list and detail. Narrow width is a stack. Width at or above 840px shows list and detail together. Host back follows that mode. `MinisProvider` stays the theme shell. No UI components are added for this goal.
2. **UI components via catalog-first refinement.** Land the named catalog in `docs/components/README.md` first, then raise detail across every component together. Each pass covers the whole catalog. A row still needs its own approved spec in `docs/plans/component-spec-template.md` before it is built. The group taxonomy is locked (purpose-first, nine groups). That lock is not a public API. Do not invent APIs, tokens, or names. Plan files stay out of git. Group analytics stay decision input until a spec is approved. Typography role components have already shipped. Layout export identifiers are locked: `Stack` and `FixedBar`; owner locked `Split` on 2026-12-21 for the desktop menu-and-content layout. Safe-area spacing stays style utilities. The Layout principle is locked: in-flow CSS, router-owned navigation, width-based adaptivity. The Layout spec is still open.
3. **Only when asked.** A second router adapter, gesture transitions, and switching Storybook docgen off `react-docgen` once TypeScript 7.1 is `latest`.
