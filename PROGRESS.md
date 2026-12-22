# PROGRESS

In-flight work only. Goals live in `docs/plans/ROADMAP.md`.

## Now

- **Catalog review follow-up.** Locked catalog remarks, `Form`, Field checker labels, Split `menuPosition`, CalendarStrip `scroll` and `today`, and icon slots `before`/`after`/`icon`. In flight in https://github.com/macrox-pro/minis/pull/41. Repository paths: `packages/minis/src/components/ui/`, `packages/storybook/.storybook/`, `docs/llms.txt`, `docs/components/README.md`.
- **Catalog 30-40 specs refresh.** Spec files in the project Agent Store updated against the catalog locks of 2026-12-20 in `docs/components/README.md` and `docs/components/layout.md` and against two owner answers of that day. Waiting on owner approval of the specs. Docs only. No component code. No PR yet.
- **Catalog open-question lock.** Owner decisions of 2026-12-20 recorded in `docs/components/README.md` and `docs/llms.txt`: `Table` locked to Display (TanStack compatibility stays structural; a first-class grid would be a separate Collections component), article-list export locked as `ProseList`, horizontal-calendar export locked as `CalendarStrip`, Layout export identifiers locked as `Stack` and `FixedBar`, and the `Banner` home rule locked (a status or promo message sits in Feedback, a content block in Display; the Banner spec names that purpose). Docs only. No PR yet.
- **Layout principle.** Owner decision 2026-12-20 locked in `docs/components/README.md`: Layout is in-flow CSS with no shell, screens, or panels; the router owns navigation (ADR 0004); desktop versus mobile is width via media/container queries, not platform detection. Analytics and open questions: `docs/components/layout.md`. `Stack` and `FixedBar` specs stay open. Docs only. No PR yet.
- **Agent naming rule.** Owner direction 2026-12-20 locked in `AGENTS.md` (Naming), `docs/agents/workflow.md` (Handoff), and the catalog naming heuristics: names use the domain's specific term, never a literal translation of the description; locked names stay verbatim in every channel. Docs only. No PR yet.
- **Adaptive split.** Waiting on human approval to build. No code yet. Goal: `docs/plans/ROADMAP.md`.

## Done

- **Catalog review corrections.** Merged in https://github.com/macrox-pro/minis/pull/40. Timeline markers, icons, and long text; `Steps`; Storybook light canvas; every Custom Class story removed; TanStack Table as a `Display/Table` story; React Hook Form as a `Forms/Form` story; Skeleton loading composition; `CalendarStrip` scroll and pins; `Progress` `variant="steps"` with a completion color.
- **Catalog Storybook review corrections.** Merged in https://github.com/macrox-pro/minis/pull/38. Landed the catalog remarks (`AvatarStack`, `ButtonGroup`, `stretched`, Button `loading`, Modal overlay, motion, `PinInput`, `Progress`, `Step`, `Placeholder`, `Blockquote`, Breadcrumbs, Pagination, Checkbox/Radio/Switch, Badge), `Split` for menu and content, Badge as a compact count pill with `mode` `new` | `prominent` and `type` `dot`, and `Tabbar` as bottom tabs. `Badge`, `Split`, and `Tabbar` style through `tv` from `src/lib/cn.ts`.
- **Storybook package.** Merged in https://github.com/macrox-pro/minis/pull/37. Moved Storybook, its stories, and Storybook-only dependencies into `packages/storybook`.
- **Storybook color scheme switch.** Merged in https://github.com/macrox-pro/minis/pull/36. Kept one Storybook mock bridge across Theme switches and updated the host theme in place.
- **Storybook integration stories.** Merged in https://github.com/macrox-pro/minis/pull/35. Moved `Display/TableTanStack` and `Forms/ReactHookForm` into the Storybook app. Kept `@tanstack/react-table` and `react-hook-form` as Storybook development dependencies only. `@macrox-pro/minis` does not declare those libraries.
- **Storybook TanStack Table resolution.** Merged in https://github.com/macrox-pro/minis/pull/34. Declared `@tanstack/react-table` and `react-hook-form` so Storybook could resolve the integration stories.
- **Catalog 40% behavior pass.** Merged in https://github.com/macrox-pro/minis/pull/33. Every named catalog export has real 40% behavior the owner can try in Storybook. Host back-button on overlays stays later.
- **Catalog 40% pass.** Merged in https://github.com/macrox-pro/minis/pull/32. Named catalog exports landed, including `CalendarStrip`, `ProseList`, `Timeline`, `Card`, `Banner`, `Table`, `Stack`, and `FixedBar`. The owner rejected that pass as stubs; the behavior pass follows.
- **Catalog coarse pass: Navigation.** Merged in https://github.com/macrox-pro/minis/pull/31. Coarse `Tabs`, `SegmentedControl`, `Breadcrumbs`, `Pagination`, and `Link`.
- **Catalog coarse pass: Overlays.** Merged in https://github.com/macrox-pro/minis/pull/30. Coarse `Modal`, `Sheet`, `ActionSheet`, `Popover`, and `Tooltip`. In-tree surfaces only.
- **Catalog coarse pass: Feedback.** Merged in https://github.com/macrox-pro/minis/pull/29. Coarse `Spinner`, `Progress`, `Skeleton`, `Snackbar`, and `Empty`.
- **Catalog coarse pass: Display.** Merged in https://github.com/macrox-pro/minis/pull/28. Coarse `Avatar`, `Image`, `Badge`, `Tag`, and `AspectRatio`.
- **Catalog coarse pass: Collections.** Merged in https://github.com/macrox-pro/minis/pull/27. Coarse `List`, `Cell`, `Section`, and `Accordion`.
- **Catalog coarse pass: Forms.** Merged in https://github.com/macrox-pro/minis/pull/26. Coarse `Input`, `Textarea`, `Checkbox`, `Radio`, `Switch`, `Select`, `Slider`, and `Field`.
- **Catalog coarse pass: Actions.** Merged in https://github.com/macrox-pro/minis/pull/24. Coarse `IconButton` and `ButtonGroup`.
- **Catalog coarse pass: Typography.** Merged in https://github.com/macrox-pro/minis/pull/23. Coarse `Prose` and `Code`.
- **Button size font.** Merged in https://github.com/macrox-pro/minis/pull/22. Button size changes the label font: `sm` subheadline-2, `md` subheadline-1, `lg` text. Line height follows that role. Weight stays `--minis-font-weight-2`.
- **Button.** Merged in https://github.com/macrox-pro/minis/pull/21. In-app Button in `packages/minis/src/components/ui/` with variants, sizes, before/after, tests, and Storybook stories.
- **Button tokens.** Merged in https://github.com/macrox-pro/minis/pull/18. Padding, gap, hover mix, pressed brightness, and disabled opacity in `packages/minis/src/styles/tokens.css`, with contract tests and docs. Tokens only. No Button component.
- **Typography components.** Merged in https://github.com/macrox-pro/minis/pull/16. LargeTitle, Title, Headline, Subheadline, Text, and Caption in `packages/minis/src/components/ui/` with weight, caps, plain, tests, and Storybook stories.
- **Typography tokens.** Merged in https://github.com/macrox-pro/minis/pull/14. Font size and line height for the ten type rows and three weight steps in `packages/minis/src/styles/tokens.css`, with contract tests and docs. Tokens only. No components.
- **Theme tokens.** Merged in https://github.com/macrox-pro/minis/pull/12. Radius roles (`control`, `surface`) and size scale (`control`, `avatar`, `icon` × `sm`, `md`, `lg`) in `packages/minis/src/styles/tokens.css`, with contract tests and docs. Tokens only. No components.
- **Catalog design decisions.** Merged in https://github.com/macrox-pro/minis/pull/10. Owner decisions of 2026-12-19 locked in `docs/components/README.md`, including shared radius, forms compatibility, articles, Table compatibility with TanStack Table features, and later Storybook integration stories. Docs only. Not a build queue. No component code, token values, or dependencies.
- **Progress citations.** Merged in https://github.com/macrox-pro/minis/pull/9. Committed docs cite repository paths and pull request URLs only.
- **Catalog taxonomy.** Merged in https://github.com/macrox-pro/minis/pull/8. Purpose-first groups locked in `docs/components/README.md` (nine groups, customization, one UI/UX). Section, Vertical Timeline, and horizontal calendar are named candidates only. No component code.
- **Component catalog analytics.** Merged in https://github.com/macrox-pro/minis/pull/7. `docs/components/` decision analytics, Typography first. Group taxonomy was not locked in that PR.
- **Theme provider.** Merged in https://github.com/macrox-pro/minis/pull/6. Full theme-provider test suite (`minis-provider.test.tsx`, `theme.test.ts`, `tokens.test.ts`), `MinisProvider` surface-sync refactor, Storybook `Auto` probe, playground status readout, `docs/decisions/0006-headless-host-controls.md` update.
- **Decisions and Prettier.** Merged in https://github.com/macrox-pro/minis/pull/5. Unibridge ADR shape, Minis ADRs 0005–0007, `prettier-plugin-tailwindcss`.
- **Task template.** Merged in https://github.com/macrox-pro/minis/pull/3. `docs/plans/task-template.md` and `docs/plans/tasks/`. Plan files stay out of git.
- **Planning rules.** Merged in https://github.com/macrox-pro/minis/pull/2. Segmented plan todos, short names, Loop/Graph. Plan files are not committed.
- **Foundation.** Merged in https://github.com/macrox-pro/minis/pull/1. `yarn verify` was green: format, lint, package build, typecheck, 13 tests, Storybook build, playground build.
