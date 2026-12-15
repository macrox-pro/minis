# Plan: Split navigation

Status: proposed. Do not start code until the human owner approves this file.

`MinisProvider` stays the theme shell and stays above the router. This plan adds the adaptive list-detail layout only. No file under `packages/minis/src/components/ui/`.

## Decisions already made

- Names: `Split`, `useSplit`, `SplitMode` (`stack` or `split`), `select`. Props: `list`, `detail`, `empty`, `at` (default `840`), `listWidth` (default `320`). Do not rename `MinisProvider`, `MinisPortal`, `MinisBackButtonBridge`, or `createMinisViewTransition`.
- The selected id is the child URL `/items/$id`, not component state. `/items` is the list.
- Width is the layout element's width, not `LaunchInfo.os` and not the device. Before the first measurement, use `window.innerWidth`. If `window` is missing or the width is `0`, mode is `stack`.
- `select` pushes in `stack` and replaces in `split`.
- Host back is on only when mode is `stack` and the detail route is active. That action opens the list route, including a cold detail URL. Host back is off on the list route and off in `split`. A child `useBackButton` still runs first.
- `createMinisViewTransition` returns `minis-push` or `minis-pop` only for a stack history-index change. Split selection and a width change return no transition.
- Narrowing while a detail is open keeps that detail. Widening puts the list back beside it. A resize does not push history and does not remount `MinisProvider`.
- `Split` does not add safe-area padding. A missing list row still renders the `detail` slot. No not-found component.

## Out of scope

Navigation rail, three columns, drag-to-resize, a not-found screen, a new color token, renaming published exports.

## Todos

Execute in order. One todo, then stop and record its evidence, then the next. Do not merge two todos.

1. Add the plan-todo rule to `AGENTS.md` (one sentence: two behaviors means two todos). Evidence: the sentence is in `AGENTS.md`.
2. Add the naming rule to `AGENTS.md`. Evidence: the Naming section lists `Split`, `useSplit`, and `select`, and says not to rename published exports.
3. Add the plan-todo rule to `docs/agents/workflow.md`. Evidence: the Plan todos section is present.
4. Write `docs/decisions/0005-adaptive-split.md` with the decisions in this file. No code. Evidence: the ADR status is accepted and matches this file.
5. Export `SplitMode` as `stack` or `split` from `packages/minis/src/navigation/split.tsx`. No hook and no component. Evidence: the type is exported and nothing else is.
6. `useSplit` records the layout element width with `ResizeObserver` and does not choose a mode yet. Evidence: the hook returns the measured width.
7. Test that the width changes when the observed element is resized. Evidence: test name in the test file.
8. Before the first measurement, `useSplit` uses `window.innerWidth`. Evidence: the fallback is in the hook.
9. Test that `window.innerWidth` is used until the element reports a width. Evidence: test name.
10. `useSplit` returns `split` when width is at least `at`, otherwise `stack`. `at` defaults to `840`. Evidence: the comparison is in the hook.
11. Test that width `839` returns `stack`. Evidence: test name.
12. Test that width `840` returns `split`. Evidence: test name.
13. Test that `at` `600` returns `split` at width `600` and `stack` at width `599`. Evidence: test name.
14. In `stack` mode with no detail child, `Split` renders `list` only. Evidence: the branch is in `Split`.
15. Test that `stack` mode without a detail child shows `list` and hides `detail`. Evidence: test name.
16. In `stack` mode with a detail child, `Split` renders `detail` only. Evidence: the branch is in `Split`.
17. Test that `stack` mode with a detail child shows `detail` and hides `list`. Evidence: test name.
18. In `split` mode with a detail child, `Split` renders `list` and `detail`. `listWidth` defaults to `320`. Evidence: the branch is in `Split`.
19. Test that `split` mode with a detail child shows both slots and the list column is `320px`. Evidence: test name.
20. In `split` mode with no detail child, `Split` renders `list` and `empty`. Evidence: the branch is in `Split`.
21. Test that `split` mode without a detail child shows `list` and `empty`. Evidence: test name.
22. Test that moving from width `900` to width `1000` does not unmount the list node. Evidence: test name.
23. `select` in `stack` mode calls `router.navigate` without replace. Evidence: the call is in `packages/minis/src/navigation/tanstack.tsx`.
24. Test that one `select` in `stack` mode appends one history entry. Evidence: test name.
25. `select` in `split` mode calls `router.navigate` with replace set. Evidence: the call is in `tanstack.tsx`.
26. Test that a second `select` in `split` mode does not increase history length. Evidence: test name.
27. Enable the host back control when mode is `stack` and the detail route is active. Evidence: the condition is in `TanStackBackButtonBridge`.
28. Test that the host back control is visible on a stack detail route. Evidence: test name.
29. That back action navigates to the list route. Evidence: the navigation target is the list route.
30. Test that host back on a stack detail route renders the list route. Evidence: test name.
31. Test that host back on a cold detail URL still renders the list route. Evidence: test name.
32. Disable the host back control when mode is `split`. Evidence: the condition is in the bridge.
33. Test that the host back control is absent in `split` mode while a detail child is showing. Evidence: test name.
34. Disable the host back control when mode is `stack` and the route is the list route. Evidence: the condition is in the bridge.
35. Test that the host back control is absent on the stack list route. Evidence: test name.
36. Test that a child `useBackButton` runs before the route back action. Do not change `useBackButton`. Evidence: test name.
37. `createMinisViewTransition` returns `minis-push` when mode is `stack` and the history index increases. Evidence: the return is in the helper.
38. Test that a stack index increase returns `minis-push`. Evidence: test name.
39. `createMinisViewTransition` returns `minis-pop` when mode is `stack` and the history index decreases. Evidence: the return is in the helper.
40. Test that a stack index decrease returns `minis-pop`. Evidence: test name.
41. `createMinisViewTransition` returns false when mode is `split`. Evidence: the return is in the helper.
42. Test that a split selection returns false. Evidence: test name.
43. When mode changes from `split` to `stack` with a detail child set, keep rendering that detail child. Evidence: the branch does not clear the child.
44. Test width `900` with a detail child, then width `400`. Detail stays visible and list hides. Evidence: test name.
45. When mode changes from `stack` to `split` with a detail child set, show `list` beside that same detail. Evidence: the branch keeps the child.
46. Test width `400` with a detail child, then width `900`. List and detail are both visible. Evidence: test name.
47. When mode changes from `stack` to `split` with no detail child, show `list` and `empty`. Evidence: the branch is in `Split`.
48. Test width `400` with no detail child, then width `900`. List and empty are visible. Evidence: test name.
49. Test that changing width does not change history length. Evidence: test name.
50. Test that a width change does not call `startViewTransition`. Evidence: test name.
51. Test that changing `Split` width from `900` to `500` keeps the same `MinisProvider` mounted. Evidence: test name.
52. When `window` is undefined, `useSplit` returns `stack` and does not throw. Evidence: the guard is in the hook.
53. Test `useSplit` with `window` undefined. Mode is `stack`. Evidence: test name.
54. When the observed width is `0`, `useSplit` returns `stack`. Evidence: the guard is in the hook.
55. Test that width `0` returns `stack`. Evidence: test name.
56. Test that unmounting `Split` disconnects its `ResizeObserver`. Evidence: test name.
57. Test that switching `colorScheme` from `light` to `dark` does not change the pathname. Evidence: test name.
58. Test that `list` and `detail` both sit under the node that has the accent override. Evidence: test name.
59. Test that a `MinisPortal` child is not a DOM descendant of `Split`. Evidence: test name.
60. `Split` does not add safe-area padding. Evidence: the root has no safe-area padding class.
61. Test that the `Split` root has no padding from the safe-area token. Evidence: test name.
62. Test that `listWidth` `200` sets the list column to `200px`. Evidence: test name.
63. `Split` still renders the detail slot when the list has no row for the id. Do not add a NotFound component. Evidence: no not-found file exists and the slot still renders.
64. Test that a detail child is shown even when the list data has no matching id. Evidence: test name.
65. Add only the URL lines for `/items` and `/items/$id` to `ARCHITECTURE.md`. Evidence: those two lines are in the Split section and no other section changed.
66. Add only the container-width rule to `ARCHITECTURE.md`. Default `840`. Measure the layout element. Evidence: that sentence is present.
67. Add only the back rule to `ARCHITECTURE.md`. On for a stack detail. Off in split. Evidence: that sentence is present.
68. Add one `ARCHITECTURE.md` sentence. Narrowing keeps the open detail. Widening puts the list back. Resize does not push history. Evidence: that sentence is present.
69. Add the export `Split` to `docs/llms.txt`. Evidence: the line is present.
70. Add the export `useSplit` to `docs/llms.txt`. Evidence: the line is present.
71. Add the export `select` to `docs/llms.txt`. Evidence: the line is present.
72. Add the playground route `/items`. It renders `Split` with a plain list. No detail route in this todo. Evidence: the route file exists and renders the list slot.
73. Add the playground route `/items/$id`. Plain HTML only. No files under `components/ui`. Evidence: the route file exists.
74. Add a Storybook story that renders `Split` at width `400` and shows only the list. Evidence: the story name.
75. Add a Storybook story that renders `Split` at width `900` and shows list and detail. Evidence: the story name.
76. Run `yarn format`. Done only when it exits `0`.
77. Run `yarn verify`. Done only when it exits `0`.
