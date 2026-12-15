# Task 0001: Adaptive split navigation

State: planned
Attempt: 0
Owner roles: planner / builder / evaluator (model tiers, see docs/agents/workflow.md)

## Goal

Keep `MinisProvider` as the theme shell. Add adaptive list/detail navigation: one URL tree, stack under 840px container width, two panes from 840px. Host back follows mode. No UI components under `packages/minis/src/components/ui/`.

## Scope

In:

- ADR `docs/decisions/0005-adaptive-split.md`
- `Split`, `useSplit`, `SplitMode` (`stack` | `split`), `select` in `packages/minis/src/navigation/`
- Default `at=840`, `listWidth=320`; measure layout element with `ResizeObserver`; before first measure use `window.innerWidth`; no `window` or width 0 → `stack`
- Routes `/items` and `/items/$id`; `select` push in stack, replace in split
- Host back on only for stack detail (including cold detail URL) → list; off on list and in split; child `useBackButton` still wins
- View transitions: `minis-push` / `minis-pop` only for stack history-index change; none for split selection or resize
- Resize: keep open detail when narrowing; show list again when widening; no history push; no `MinisProvider` remount; no safe-area padding on Split; missing list row still shows `detail`
- Docs: `ARCHITECTURE.md` (URL, width, back, resize), `docs/llms.txt` exports
- Playground `/items` + `/items/$id` (plain HTML)
- Storybook: stack at width 400, split at width 900
- `yarn format`, then `yarn verify`

Out:

- Navigation rail, three columns, drag-to-resize, not-found screen
- New color tokens
- Renaming published exports (`MinisProvider`, `MinisPortal`, `MinisBackButtonBridge`, `createMinisViewTransition`)
- Any file under `packages/minis/src/components/ui/`

## Acceptance criteria

1. ADR 0005 records the decisions above. Evidence: file exists, no code in that commit slice.
2. `SplitMode` is exported as `stack` | `split` from `packages/minis/src/navigation/split.tsx`.
3. `useSplit` records layout width via `ResizeObserver`. Evidence: `split-observe-test`.
4. Before first measurement, `useSplit` uses `window.innerWidth`. Evidence: `split-window-fallback-test`.
5. Mode is `split` when width ≥ `at` (default 840), else `stack`. Evidence: `split-threshold-narrow-test`, `split-threshold-wide-test`, `split-threshold-at-test`.
6. Stack + no detail → list only. Evidence: `split-stack-list-test`.
7. Stack + detail → detail only. Evidence: `split-stack-detail-test`.
8. Split + detail → list and detail; list column default 320px. Evidence: `split-wide-test`.
9. Split + no detail → list and empty. Evidence: `split-empty-test`.
10. Widening within split does not unmount the list node. Evidence: `split-keep-list-test`.
11. `select` in stack navigates without replace (one history entry). Evidence: `select-push-test`.
12. `select` in split navigates with replace (second select does not grow history). Evidence: `select-replace-test`.
13. Host back visible on stack detail; action goes to list, including cold detail URL. Evidence: `back-stack-on-test`, `back-to-list-test`, `back-cold-test`.
14. Host back absent in split and on stack list. Evidence: `back-split-off-test`, `back-list-off-test`.
15. Child `useBackButton` runs before route back. Evidence: `overlay-wins-test`.
16. Stack history index up → `minis-push`; down → `minis-pop`; split selection → `false`. Evidence: `transition-push-test`, `transition-pop-test`, `transition-split-off-test`.
17. Resize stack↔split keeps detail / joins list / shows empty as specified; no history change; no `startViewTransition`; `MinisProvider` stays mounted. Evidence: `resize-detail-stays-test`, `resize-detail-joins-test`, `resize-empty-joins-test`, `resize-no-history-test`, `resize-no-transition-test`, `theme-stability-test`.
18. SSR / width 0 → `stack`; ResizeObserver disconnected on unmount. Evidence: `ssr-stack-test`, `width-zero-test`, `observer-cleanup-test`.
19. Theme/scheme changes do not change pathname; panes share accent node; portal escapes Split; no safe-area padding on Split root; `listWidth` 200 → 200px; missing row still shows detail. Evidence: `scheme-keeps-route-test`, `panes-share-accent-test`, `portal-escapes-test`, `split-no-safe-pad-test`, `list-width-test`, `missing-row-test`.
20. `ARCHITECTURE.md` has URL, container-width (840), back, and resize rules only as specified.
21. `docs/llms.txt` lists `Split`, `useSplit`, `select`.
22. Playground has `/items` and `/items/$id` with plain HTML; no `components/ui` files.
23. Storybook stories: width 400 list-only; width 900 list+detail.
24. `yarn format` exits 0. `yarn verify` exits 0.

## Test list

- `split-observe-test`
- `split-window-fallback-test`
- `split-threshold-narrow-test`
- `split-threshold-wide-test`
- `split-threshold-at-test`
- `split-stack-list-test`
- `split-stack-detail-test`
- `split-wide-test`
- `split-empty-test`
- `split-keep-list-test`
- `select-push-test`
- `select-replace-test`
- `back-stack-on-test`
- `back-to-list-test`
- `back-cold-test`
- `back-split-off-test`
- `back-list-off-test`
- `overlay-wins-test`
- `transition-push-test`
- `transition-pop-test`
- `transition-split-off-test`
- `resize-detail-stays-test`
- `resize-detail-joins-test`
- `resize-empty-joins-test`
- `resize-no-history-test`
- `resize-no-transition-test`
- `theme-stability-test`
- `ssr-stack-test`
- `width-zero-test`
- `observer-cleanup-test`
- `scheme-keeps-route-test`
- `panes-share-accent-test`
- `portal-escapes-test`
- `split-no-safe-pad-test`
- `list-width-test`
- `missing-row-test`
- `yarn format`
- `yarn verify`

## Risks and open questions

- Cursor plan cards under `/opt/cursor/artifacts/plans/` are UI-only; this file is the build contract.
- Large Cursor todo lists may show **0 To-dos** in the plan preview; acceptance criteria here are authoritative.
- Industry basis: Apple `NavigationSplitView` compact stack; Material list-detail ~840; TanStack list layout + detail child. Do not copy `expo-router/unstable-split-view`.

## Evaluation log

- Verdict: FAIL (default). Evidence: not built yet.
