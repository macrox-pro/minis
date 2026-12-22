# PROGRESS

In-flight work only. Goals live in `docs/plans/ROADMAP.md`.

## Now

- **Surface and Divider.** Catalog pass: `Surface` and `Divider` in Display, Card nests Surface, Section stories place pressable Cells on outlined Surface, overlay stories compose Divider at named group boundaries. In flight. Pull request: https://github.com/macrox-pro/minis/pull/51. Repository paths: `packages/minis/src/components/ui/surface.tsx`, `packages/minis/src/components/ui/divider.tsx`, `packages/minis/src/components/ui/card.tsx`, `packages/storybook/.storybook/surface.stories.tsx`, `packages/storybook/.storybook/divider.stories.tsx`, `packages/storybook/.storybook/section.stories.tsx`.
- **Cell radius and selected fill.** `Cell` is a rounded row with no bottom divider; selected and hover keep the control radius. List keeps its gap. In flight. Pull request: https://github.com/macrox-pro/minis/pull/49. Repository paths: `packages/minis/src/components/ui/cell.tsx`, `packages/storybook/.storybook/cell.stories.tsx`.
- **Adaptive split.** Waiting on human approval to build. Goal: `docs/plans/ROADMAP.md`.
- **Named kit token classes.** Arbitrary CSS-variable classes become named kit utilities. CSS variables `--minis-*` stay. ADR 0010. Pull request: https://github.com/macrox-pro/minis/pull/47.
- **Section header and footer.** `Section` uses `header` and `footer` (`ReactNode`) in place of `title`. Pull request: https://github.com/macrox-pro/minis/pull/48.
- **Snackbar peek stack.** Several open `Snackbar` mounts form a collapsed peek stack. Pull request: https://github.com/macrox-pro/minis/pull/50.

## Done

- **Tailwind-variants consistency.** Merged in https://github.com/macrox-pro/minis/pull/46. Catalog UI variants and slots go through `tv` / `defineVariants` recipes. `Breadcrumbs` gains `BreadcrumbsSeparator` and a `separator` prop.
- **Storybook stories location.** Merged in https://github.com/macrox-pro/minis/pull/45. Every story lives in `packages/storybook/.storybook/`.
- **Storybook docs pass.** Merged in https://github.com/macrox-pro/minis/pull/44. Story and component descriptions, enum controls, and the `Split` story.
- **Catalog consistency pass.** Merged in https://github.com/macrox-pro/minis/pull/43. Forms contract (ADR 0009), overlay recipes, spacing and elevation tokens (ADR 0008).
- **Slider look unify.** Merged in https://github.com/macrox-pro/minis/pull/42. Single-value and range `Slider` share one custom track and thumb.
- **Catalog review follow-up.** Merged in https://github.com/macrox-pro/minis/pull/41. Icon slots, `Form`, and range `Slider`.
- **Catalog review corrections.** Merged in https://github.com/macrox-pro/minis/pull/40. Timeline, `Steps`, Storybook canvas, and integration stories.
- **Catalog Storybook review corrections.** Merged in https://github.com/macrox-pro/minis/pull/38. Catalog remarks plus `Split`, `Tabbar`, and `Badge`.
- **Storybook package.** Merged in https://github.com/macrox-pro/minis/pull/37. Storybook lives in `packages/storybook`.
- **Storybook color scheme switch.** Merged in https://github.com/macrox-pro/minis/pull/36.
- **Storybook integration stories.** Merged in https://github.com/macrox-pro/minis/pull/35.
- **Storybook TanStack Table resolution.** Merged in https://github.com/macrox-pro/minis/pull/34.
- **Catalog 40% behavior pass.** Merged in https://github.com/macrox-pro/minis/pull/33.
- **Catalog 40% pass.** Merged in https://github.com/macrox-pro/minis/pull/32. Named catalog exports landed, including `CalendarStrip`, `ProseList`, `Timeline`, `Card`, `Banner`, `Table`, `Stack`, and `FixedBar`.
- **Catalog coarse pass: Navigation.** Merged in https://github.com/macrox-pro/minis/pull/31.
- **Catalog coarse pass: Overlays.** Merged in https://github.com/macrox-pro/minis/pull/30.
- **Catalog coarse pass: Feedback.** Merged in https://github.com/macrox-pro/minis/pull/29.
- **Catalog coarse pass: Display.** Merged in https://github.com/macrox-pro/minis/pull/28.
- **Catalog coarse pass: Collections.** Merged in https://github.com/macrox-pro/minis/pull/27.
- **Catalog coarse pass: Forms.** Merged in https://github.com/macrox-pro/minis/pull/26.
- **Catalog coarse pass: Actions.** Merged in https://github.com/macrox-pro/minis/pull/24.
- **Catalog coarse pass: Typography.** Merged in https://github.com/macrox-pro/minis/pull/23.
- **Button size font.** Merged in https://github.com/macrox-pro/minis/pull/22.
- **Button.** Merged in https://github.com/macrox-pro/minis/pull/21.
- **Button tokens.** Merged in https://github.com/macrox-pro/minis/pull/18.
- **Typography components.** Merged in https://github.com/macrox-pro/minis/pull/16.
- **Typography tokens.** Merged in https://github.com/macrox-pro/minis/pull/14.
- **Theme tokens.** Merged in https://github.com/macrox-pro/minis/pull/12.
- **Catalog design decisions.** Merged in https://github.com/macrox-pro/minis/pull/10.
- **Progress citations.** Merged in https://github.com/macrox-pro/minis/pull/9.
- **Catalog taxonomy.** Merged in https://github.com/macrox-pro/minis/pull/8.
- **Component catalog analytics.** Merged in https://github.com/macrox-pro/minis/pull/7.
- **Theme provider.** Merged in https://github.com/macrox-pro/minis/pull/6.
- **Decisions and Prettier.** Merged in https://github.com/macrox-pro/minis/pull/5.
- **Task template.** Merged in https://github.com/macrox-pro/minis/pull/3.
- **Planning rules.** Merged in https://github.com/macrox-pro/minis/pull/2.
- **Foundation.** Merged in https://github.com/macrox-pro/minis/pull/1.
