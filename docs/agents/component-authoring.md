# Component Authoring Rules

- **Spec required:** Never create or modify a UI component without an explicit approved spec for the affected behavior (`docs/plans/component-spec-template.md`).
- **Naming:** Kebab-case file names (`alert-dialog.tsx`), PascalCase component exports, `<name>Variants` recipe exports.
- **React 19:** Use direct `ref` via `React.ComponentProps<'...'>`. Do not use `React.forwardRef`.
- **DOM slots:** Add `data-slot="<part>"` on every rendered structural element.
- **Styling:** Build variants as tailwind-variants recipes: `import { tv } from '../../lib/cn'` (path relative to `src/components/ui/`; also `cn`, `defineVariants`, `VariantProps` from the same module). Never import the `tailwind-variants` package directly. Use static Tailwind v4 utility classes backed by semantic tokens from `src/styles/tokens.css` (never raw hex colors or dynamically concatenated class names).
- **Overlays & Portals:** Use `@floating-ui/react` + `<MinisPortal>` (or `<FloatingPortal root={portalContainer}>` via `usePortalContainer()`). Wire modal/sheet/drawer dismissal to `@unibridge/react`'s LIFO `useBackButton(onClose, open)` when specified.
- **Forms rule (ADR 0009):** The focusable native input owns `id`, `ref`, `name`, `disabled`, `aria-*`, `onBlur`, and `onFocus`. `register()` drives Input, Textarea, Select, Checkbox, and Radio; the stateful controls (Switch, Slider, SegmentedControl, PinInput, CalendarStrip) are wired through `Controller` with their value-first callbacks (`onValueChange`, `onCheckedChange`, CalendarStrip `onChange`). Recipes live in `docs/forms.md`.
- **Positioning vs motion:** Never animate `transform` on an element that positioning owns (a Floating UI floating element, a Tailwind `translate` utility). Animate an inner element instead; the float and dialog keyframes scale only.
- **Layer DAG:** Never import from `apps/` or create circular imports between components. Never import a router directly inside `src/components/ui/`.
- Separate calculations from the React lifecycle. Name standalone modules in `src/lib/` after the operation they perform, as in [contrast.ts](../../packages/minis/src/lib/contrast.ts). Put extracted React hooks in `src/hooks/use-*.ts`. For example, [useButtonContrast](../../packages/minis/src/hooks/use-button-contrast.ts) observes theme changes and [useButtonGlow](../../packages/minis/src/hooks/use-button-glow.ts) tracks the pointer. Hooks may call library functions. Keep `lib` independent of hooks and UI components, including their types. Keep extracted modules internal to the package.

## Component design evidence

Before introducing behavior or composition APIs, inspect relevant implementations in established UI libraries. Record links to the specific examples, the trade-offs, and why the chosen design fits Minis. Verify accessibility, wrappers and controlled state against tests. Prefer explicit composition over inspecting React element types when layout depends on caller intent.

See the [catalog review](../component-review.md) for specific examples and local decisions.

## Responsive layout

Design every component to work within its available container width. Allow text and flex children to shrink and wrap where appropriate. Keep controls usable with long labels, translated text and increased text size. Use local scrolling for inherently wide content and preserve keyboard access. Apply breakpoints where the layout needs to change. Leave page and viewport layout to the application.

Verify examples at narrow mobile and wide desktop widths, including 320px and 1024px, with long content. Check focus visibility, clipping and page overflow in Storybook. Add regression tests for layout contracts and record browser checks when changing responsive behavior.
