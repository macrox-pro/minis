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
