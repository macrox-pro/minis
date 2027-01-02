# Component Authoring Rules

Apply [AGENTS.md](../../AGENTS.md) for approved scope, naming, shared internals, icons, imports and literal styling. Use PascalCase exports and `<name>Variants` recipes. Keep shared internals in their own kebab-case modules. Keep `lib` independent of hooks and UI, including types. Preserve Popover and modal Sheet behavior separately.

- Use direct refs without `React.forwardRef` and mark structural elements with `data-slot`.
- **Effects & resources:** Use Effects to synchronize with external systems, include every reactive dependency, and clean up listeners, timers, observers, animation frames and shared DOM changes. Derive render data during render and handle user actions in their event handlers. Cancel event-owned delayed work when it can outlive or be superseded by its owner; verify cleanup at the owning layer. Do not add debounce/settle timers or artificial waits without necessity; every intentional delay is caller-overridable with its default defined in one shared place, and tests avoid sleeps.
- **Overlays & Portals:** Use `@floating-ui/react` + `<MinisPortal>` (or `<FloatingPortal root={portalContainer}>` via `usePortalContainer()`). Wire modal/sheet/drawer dismissal to `@unibridge/react`'s LIFO `useBackButton(onClose, open)` when specified.
- **Forms.** Follow [form ownership and RHF wiring](../forms.md). Use `register()` for NativeSelect and `Controller` for Select and MultiSelect. Check ref, focus, blur and submitted values.
- **Positioning vs motion:** Never animate `transform` on an element that positioning owns (a Floating UI floating element, a Tailwind `translate` utility). Animate an inner element instead; the float and dialog keyframes scale only.
- Prefer explicit composition over inspecting element types. Check wrappers, accessibility and controlled state. For geometry exceptions follow [styling](styling-and-tokens.md).

## UX validation

For composition APIs, compare established implementations and record links and trade-offs. Before building a new or changed user-facing interaction (input, select/combobox, editable list, picker, menu, overlay, icon action), benchmark the actual UX in established libraries using rendered examples, screenshots or source — not API or ARIA documentation alone. Record a UX map in the approved plan/spec:

- states for entry, typing/editing, creation, selection, removal/clear, disabled, hover/focus, keyboard/Tab and mobile;
- exact placement and maximum count of every visible action/icon in each region (field, chips, menu rows, footer/popover); no duplicate or competing controls;
- alternatives, trade-offs and visual references; for listbox actions state how they respect the ARIA interaction model.

Ambiguous or contested UX (where destructive/edit actions live, inline vs modal, extra icons, clear/remove overlap) requires at least two independent UX reviews/analysts before implementation and explicit owner approval of the UX map. API/ARIA compliance is not UX validation. After implementation, verify the rendered interaction in a real browser against the map (placement, count, focus, mobile) and include that evidence in review.

See the [catalog review](../component-review.md) for specific examples and local decisions.

## Responsive layout

Design every component to work within its available container width. Allow text and flex children to shrink and wrap where appropriate. Keep controls usable with long labels, translated text and increased text size. Use local scrolling for inherently wide content and preserve keyboard access. Apply breakpoints where the layout needs to change. Leave page and viewport layout to the application.

Derive layout, sizing and overflow from CSS/Tailwind classes, design tokens, size/spacing rules and DOM geometry; do not launch browsers, CUA or browser automation for trial-and-error layout discovery. Add regression tests for layout contracts (classes, token mappings, containment, clipping rules) at the owning layer.

Verify examples at narrow mobile and wide desktop widths, including 320px and 1024px, with long content. Check focus visibility, clipping and page overflow in Storybook. Run rendered browser checks only when explicitly required by the task or when a rendered interaction cannot be verified from rules; record any such checks when changing responsive behavior.
