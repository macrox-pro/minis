# Stories & Tests Rules

## Test economy

- Each test must catch a distinct regression in approved behavior. Name the failure. Extend existing coverage first, table-drive equivalent inputs and remove redundant cases. Test count is never a quality goal.
- Test once at the owning layer. Use unit tests for distinct algorithm or hook contracts, jsdom for state, callbacks and DOM wiring, and a real browser for native focus, events and layout. Compare against the native baseline. Correct misleading mocks and capture the real failure once.
- Delete obsolete assertions when approved behavior changes or the platform takes over. Retain evidence for the current outcome. Never preserve a helper, constant, class list or simulated browser rule solely to satisfy a test.
- Check relevant transitions, empty/disabled/reordered/shrinking inputs, boundaries, invalid fallback, valid falsy values, controlled resync, batched and no-op changes, cancellation, cleanup, SSR/hydration and reduced motion. Verify applicable keyboard, ARIA, ref, slot, override and portal contracts. Skip trivial defaults, framework internals and undocumented class lists.
- **Test placement:** Put each test file beside the source file it covers and give it the same basename and extension with `.test` before the extension. For example, use `name.test.ts` beside `name.ts` and `name.test.tsx` beside `name.tsx`.
- **Floating UI tests:** Flush microtasks (`await act(async () => {})`) after mounting positioned floating elements to prevent `act(...)` warnings.

## Stories

- Use Storybook 11 CSF, `@storybook/react-vite` and `@storybook/addon-a11y`. Inherit the mock host, `MinisProvider`, theme and accent tools from [preview](../../packages/storybook/.storybook/preview.tsx). Keep root-package tests Unibridge-free. Use the `/unibridge` entry for integrations. Cover standalone no-op Back and router bridges.
- Inline Docs share one document. Scope provider and portal themes with `syncDocumentTheme={false}`. Verify Light and Dark together in Foundation Docs. Use parent gaps where children reset margins.
- Follow [catalog order](../../packages/storybook/.storybook/main.ts). Keep titles and export names stable. Set `component` and English `parameters.docs.description.component` for autodocs. Use [shared metadata](../../packages/storybook/src/story.ts), default example first, then sizes and states.
- Use [kit spacing and type](../sizing.md), accessible labels and plausible hints. Show code must be standalone TSX including imports, fixtures and handlers. Use `desc` with args or render. For complex examples pass rendered TSX via `?raw` as the second argument. Avoid parallel strings. Inspect built Docs output.
- Use plain HTML for foundation stories and tests. Never invent kit components. Follow [responsive checks](component-authoring.md) in the canvas.
