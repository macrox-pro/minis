# Stories & Tests Rules

- **Storybook 11:** Use CSF format compatible with `@storybook/react-vite` v11 and `@storybook/addon-a11y`. Stories automatically inherit the mock `UnibridgeProvider` + `MinisProvider` decorator (including color scheme and accent toolbar controls) from `packages/storybook/.storybook/preview.tsx`.
- **Testing Library + Vitest:** Test real DOM behavior, `data-slot` attributes, `ref` forwarding, `className` overrides, keyboard/ARIA accessibility, and portal rendering.
- **Floating UI tests:** Flush microtasks (`await act(async () => {})`) after mounting positioned floating elements to prevent `act(...)` warnings.
- **Sidebar order & docs:** Story groups follow the catalog order set by `storySorts` in `packages/storybook/.storybook/main.ts` (Foundation, Typography, Actions, Forms, Collections, Display, Feedback, Overlays, Navigation, Layout). Every component story `meta` sets `component` and an English `parameters.docs.description.component`; `autodocs` is on globally in `preview.tsx`.
- **No premature components:** Foundation stories and tests must test foundation primitives (`MinisProvider`, theming/accents, `MinisPortal`, navigation bridge) using plain HTML elements — never invent UI components for test/story convenience.
