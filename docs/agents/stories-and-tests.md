# Stories & Tests Rules

- **Storybook 11:** Use CSF format compatible with `@storybook/react-vite` v11 and `@storybook/addon-a11y`. Stories automatically inherit the mock `UnibridgeProvider` + `MinisProvider` decorator (including color scheme and accent toolbar controls) from `packages/storybook/.storybook/preview.tsx`.
- Inline Docs stories share one document. Keep theme changes scoped to their provider and portal with `syncDocumentTheme={false}`. Verify Light and Dark together in Foundation Docs. Use parent gaps where children reset margins.
- **Testing Library + Vitest:** Test real DOM behavior, `data-slot` attributes, `ref` forwarding, `className` overrides, keyboard/ARIA accessibility, and portal rendering.
- **Test placement:** Put each test file beside the source file it covers and give it the same basename and extension with `.test` before the extension. For example, use `name.test.ts` beside `name.ts` and `name.test.tsx` beside `name.tsx`.
- **Floating UI tests:** Flush microtasks (`await act(async () => {})`) after mounting positioned floating elements to prevent `act(...)` warnings.
- **Sidebar order & docs:** Story groups follow the catalog order set by `storySorts` in `packages/storybook/.storybook/main.ts` (Foundation, Typography, Actions, Forms, Collections, Display, Feedback, Overlays, Navigation, Layout). Every component story `meta` sets `component` and an English `parameters.docs.description.component`; `autodocs` is on globally in `preview.tsx`.
- Use [the shared story metadata](../../packages/storybook/src/story.ts) for descriptions and repeated controls. Keep titles and export names stable when changing sidebar order. Put the default example first, then size comparisons and states where available.
- Use [kit spacing and type roles](../sizing.md) in demos. Check the canvas at 320px. Keep scrolling local to wide content and verify keyboard access.
- Keep a visible or accessible label. A placeholder should show a plausible value or hint, such as `you@example.com` for Email. Show code must provide a standalone TSX module with imports, fixture data and handlers. Use the shared `desc` call and static args or a render function. For complex examples, import the rendered TSX with `?raw` as the second argument. Never maintain parallel source strings. Inspect the generated Show code examples on the built Docs page.
- **No premature components:** Foundation stories and tests must test foundation primitives (`MinisProvider`, theming/accents, `MinisPortal`, navigation bridge) using plain HTML elements — never invent UI components for test/story convenience.

- Check responsive examples at 320px and 1024px with long labels and text. Verify local scrolling and keyboard focus where content exceeds the available width.
