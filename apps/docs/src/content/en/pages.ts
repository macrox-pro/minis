import type { DocPageContent } from '../types'

export const pages: Record<string, DocPageContent> = {
  home: {
    slug: '',
    title: '@macrox-pro/minis',
    description: 'TypeScript + React UI kit for Mini Apps and plain React or PWA interfaces.',
    blocks: [
      {
        type: 'paragraph',
        text: 'MINIS ships typed React 19 components, semantic design tokens, overlays with optional host-back integration, date and time inputs, and a router-agnostic navigation contract. Use the standalone package entry with no bridge requirement, or add the optional `@macrox-pro/minis/unibridge` entry for Telegram, VK, MAX and browser hosts.',
      },
      {
        type: 'code',
        language: 'tsx',
        title: 'Quick example',
        code: 'import { Button, MinisProvider, Stack, Text } from \'@macrox-pro/minis\'\nimport \'@macrox-pro/minis/styles.css\'\n\nexport function App() {\n  return (\n    <MinisProvider colorScheme="auto">\n      <Stack gap="md">\n        <Text>Ship a consistent Mini App interface.</Text>\n        <Button>Continue</Button>\n      </Stack>\n    </MinisProvider>\n  )\n}',
      },
      {
        type: 'list',
        items: [
          '[Getting started](/getting-started/) — install the package, import the stylesheet and mount MinisProvider.',
          '[Theming and tokens](/theming/) — semantic color, typography, spacing, radius and elevation tokens.',
          '[Foundations](/foundations/) — typography roles, layout sizing, accessibility and motion.',
          '[Catalog](/components/) — every shipped component across the nine locked groups.',
          '[Guides](/guides/) — forms, overlays, router adapters and host integration.',
          '[Storybook](https://macrox-pro.github.io/minis/storybook/) — the full interactive workbench.',
          '[Playground](https://macrox-pro.github.io/minis/playground/) — a mobile and desktop sandbox with live theme controls.',
        ],
      },
      {
        type: 'callout',
        title: 'Source of truth',
        text: 'Component examples on this site render the same stories as Storybook, while the props tables are extracted from the TypeScript declarations in packages/minis. A drift check in yarn verify keeps both in sync.',
      },
    ],
  },
  'getting-started': {
    slug: 'getting-started',
    title: 'Getting started',
    description: 'Install @macrox-pro/minis, load the stylesheet and wrap the app in MinisProvider.',
    blocks: [
      {
        type: 'paragraph',
        text: 'MINIS targets React 19 and Tailwind CSS v4. The package is ESM-only and requires Node 22.12 or newer for the workspace tooling.',
      },
      { type: 'heading', id: 'installation', text: 'Installation' },
      {
        type: 'code',
        language: 'bash',
        title: 'Add the package',
        code: 'yarn add @macrox-pro/minis react react-dom\n# Optional host integration for Telegram, VK, MAX and browser bridges:\nyarn add @unibridge/core @unibridge/react',
      },
      {
        type: 'paragraph',
        text: '`react` and `react-dom` are peer dependencies. `@tanstack/react-router` and `@unibridge/*` are optional peers: the root entry never imports them, and you add them only for the router adapter or the optional host integration.',
      },
      { type: 'heading', id: 'styles-entry', text: 'Styles entry' },
      {
        type: 'paragraph',
        text: 'Import the consumer stylesheet once at the application entry. It pulls in the `@source` scan of the published library, the semantic tokens, the directional view transition presets, motion and accessibility rules.',
      },
      {
        type: 'code',
        language: 'css',
        title: 'src/styles.css',
        code: "@import 'tailwindcss';\n@import '@macrox-pro/minis/styles.css';",
      },
      {
        type: 'paragraph',
        text: 'Do not run `cn build` inside the library: `cn` and `tv` resolve the named kit classes at runtime through `cn/config`. A consumer Vite app only needs `@tailwindcss/vite` and the import above.',
      },
      { type: 'heading', id: 'provider', text: 'MinisProvider' },
      {
        type: 'paragraph',
        text: 'Mount `<MinisProvider>` once around the application. The standalone provider owns the color scheme, accent and theme overrides, document theme sync and the portal container. `auto` follows `prefers-color-scheme` when no host scheme is supplied.',
      },
      {
        type: 'code',
        language: 'tsx',
        title: 'src/main.tsx',
        code: "import { StrictMode } from 'react'\nimport { createRoot } from 'react-dom/client'\nimport { MinisProvider } from '@macrox-pro/minis'\nimport './styles.css'\nimport { App } from './app'\n\ncreateRoot(document.getElementById('root')!).render(\n  <StrictMode>\n    <MinisProvider colorScheme=\"auto\" syncDocumentTheme>\n      <App />\n    </MinisProvider>\n  </StrictMode>,\n)",
      },
      { type: 'heading', id: 'first-component', text: 'First component' },
      {
        type: 'code',
        language: 'tsx',
        title: 'src/app.tsx',
        code: 'import { Button, Card, Headline, Stack, Text } from \'@macrox-pro/minis\'\n\nexport function App() {\n  return (\n    <Card className="max-w-sm">\n      <Stack gap="sm">\n        <Headline>Welcome to MINIS</Headline>\n        <Text>Components compose from the kit tokens and own their keyboard behavior.</Text>\n        <Button>Get started</Button>\n      </Stack>\n    </Card>\n  )\n}',
      },
      {
        type: 'callout',
        title: 'Optional host integration',
        text: 'Swap the root provider for the `MinisProvider` exported from `@macrox-pro/minis/unibridge` when the app runs inside a supported host. It auto-mounts UnibridgeProvider, mirrors host theme colors and supplies the guarded host Back binder.',
      },
      {
        type: 'list',
        items: [
          '[Browse the component catalog](/components/) for live examples and typed props.',
          '[Open Storybook](https://macrox-pro.github.io/minis/storybook/) to inspect states interactively.',
          '[Open Playground](https://macrox-pro.github.io/minis/playground/) to test theme presets and routing.',
        ],
      },
    ],
  },
  theming: {
    slug: 'theming',
    title: 'Theming and tokens',
    description:
      'Semantic color roles, typography, spacing, shape and elevation controlled through MinisProvider and CSS variables.',
    blocks: [
      {
        type: 'paragraph',
        text: 'MINIS exposes one semantic token layer mapped into Tailwind CSS v4 through `@theme inline`. Components consume named kit utilities instead of raw palette values, so a theme override updates every surface, control and overlay together.',
      },
      { type: 'heading', id: 'precedence', text: 'Color token precedence' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Explicit MINIS overrides written by `<MinisProvider theme={...} accent={...} />` as `--minis-override-*`. Theme keys win over the accent shorthand.',
          'Host dynamic palette slots written by an integration as `--ub-theme-*`.',
          'MINIS light or dark fallback defaults under `--minis-default-*`.',
        ],
      },
      {
        type: 'paragraph',
        text: 'A forced `colorScheme` selects only the light or dark MINIS defaults. Radius, size, typography, spacing and control-state tokens resolve between overrides and defaults with no host tier; elevation has light and dark defaults.',
      },
      { type: 'heading', id: 'semantic-roles', text: 'Semantic roles' },
      {
        type: 'table',
        columns: ['Role', 'Utilities', 'Usage'],
        rows: [
          [
            'Surfaces',
            '`bg-background`, `bg-secondary`, `bg-surface`, `bg-header`, `bg-bottom-bar`',
            'Page, grouped rows, raised cards, top chrome and bottom bars',
          ],
          [
            'Text',
            '`text-foreground`, `text-muted-foreground`, `text-subtitle`, `text-section-header`',
            'Primary copy, hints, subtitles and uppercase section labels',
          ],
          [
            'Interactive',
            '`bg-primary`, `text-primary-foreground`, `text-accent`, `text-link`, `bg-destructive`, `bg-success`',
            'Calls to action, links, accents and status feedback',
          ],
          ['Borders and focus', '`border-border`, `ring-ring`', 'Dividers, outlines and the shared focus ring'],
        ],
      },
      { type: 'heading', id: 'provider-props', text: 'Provider overrides' },
      {
        type: 'code',
        language: 'tsx',
        title: 'Theme overrides',
        code: "import { MinisProvider, fromTelegramThemeParams } from '@macrox-pro/minis'\n\n<MinisProvider\n  colorScheme=\"dark\"\n  accent=\"#7c3aed\"\n  theme={{ primary: '#2563eb', background: '#0b1020' }}\n>\n  <App />\n</MinisProvider>\n\n// Map all 15 Telegram ThemeParams fields:\nconst telegram = fromTelegramThemeParams({ bg_color: '#17212b', text_color: '#f5f5f5' })",
      },
      {
        type: 'paragraph',
        text: '`accent` accepts either a CSS color string or a structured object for `primary`, `foreground`, `text`, `link` and `ring`. The provider writes overrides to both the app root and the portal root so dialogs, sheets, popovers and tooltips inherit the same theme.',
      },
      { type: 'heading', id: 'typography-spacing', text: 'Typography, spacing and shape' },
      {
        type: 'list',
        items: [
          'Type roles use `text-size-<role>` with `leading-<role>`; the body role is `text-size-body` with `leading-text`. Weights use `font-weight-1`, `font-weight-2` and `font-weight-3` (700, 600 and 400).',
          'Layout spacing uses the six-step scale `space-1` through `space-6` with `gap-space-<n>`, `p-space-<n>` and `m-space-<n>` utilities.',
          'Control geometry uses `h-control-<step>`, `size-avatar-<step>` and `size-icon-<step>`; padding uses `px-padding-control-<step>` and `gap-gap-control-<step>`.',
          'Shape tokens are `rounded-control` (8px) and `rounded-surface` (12px); circles use Tailwind `rounded-full`. Elevation uses `shadow-elevated`, `shadow-overlay` and `shadow-bar`.',
        ],
      },
      {
        type: 'callout',
        title: 'Named utilities stay literal',
        text: 'Read tokens through the named kit utilities instead of arbitrary CSS-variable classes. `cn` and `tv` register those class groups at runtime, so a caller class replaces the kit class instead of conflicting with it.',
      },
      {
        type: 'list',
        items: [
          'Explore every role live on the [Foundations](/foundations/) page and in the [Foundation Storybook stories](https://macrox-pro.github.io/minis/storybook/?path=/docs/foundation-tokens-portal--docs).',
          'The complete token list lives in [tokens.css](https://github.com/macrox-pro/minis/blob/main/packages/minis/src/styles/tokens.css) and [docs/llms.txt](https://github.com/macrox-pro/minis/blob/main/docs/llms.txt).',
        ],
      },
    ],
  },
  foundations: {
    slug: 'foundations',
    title: 'Foundations',
    description: 'Typography roles, spacing and sizing, elevation, motion, accessibility and portal behavior.',
    blocks: [
      {
        type: 'paragraph',
        text: 'Foundations describe the visual and interaction rules every component shares. The examples below are the same Storybook stories used by the workbench.',
      },
      { type: 'heading', id: 'typography', text: 'Typography' },
      {
        type: 'paragraph',
        text: 'Ten type roles cover page hierarchy and body text. Each role owns a font size and line height pair; weight is independent through three steps. Components render semantic elements by default and accept `Component` to swap the element without changing the type role.',
      },
      {
        type: 'table',
        columns: ['Role', 'Size / line height', 'Utilities'],
        rows: [
          ['LargeTitle', '34 / 42', '`text-size-large-title leading-large-title`'],
          ['Title 1', '28 / 36', '`text-size-title-1 leading-title-1`'],
          ['Title 2', '24 / 32', '`text-size-title-2 leading-title-2`'],
          ['Title 3', '20 / 24', '`text-size-title-3 leading-title-3`'],
          ['Headline', '19 / 28', '`text-size-headline leading-headline`'],
          ['Subheadline 1', '16 / 24', '`text-size-subheadline-1 leading-subheadline-1`'],
          ['Subheadline 2', '15 / 22', '`text-size-subheadline-2 leading-subheadline-2`'],
          ['Text', '17 / 26', '`text-size-body leading-text`'],
          ['Caption 1', '13 / 20', '`text-size-caption-1 leading-caption-1`'],
          ['Caption 2', '11 / 16', '`text-size-caption-2 leading-caption-2`'],
        ],
      },
      {
        type: 'stories',
        storyFile: 'typography',
        stories: [
          { exportName: 'Hierarchy', title: 'Typography hierarchy' },
          { exportName: 'Weights', title: 'Weight steps' },
        ],
      },
      { type: 'heading', id: 'spacing-sizing', text: 'Spacing and sizing' },
      {
        type: 'list',
        items: [
          'Spacing steps `space-1` through `space-6` default to 4, 8, 12, 16, 20 and 24px at a 16px root. Use one step for related gaps and padding in a block.',
          'Control steps: `sm` 32px, `md` 40px, `lg` 48px. Padding defaults to 12, 16 and 20px and gap to 8, 8 and 12px.',
          'Icon steps: `sm` 16px, `md` 20px, `lg` 24px. Avatar steps: `sm` 24px, `md` 40px, `lg` 48px.',
          'Safe area utilities `pt-safe-top`, `pr-safe-right`, `pb-safe-bottom` and `pl-safe-left` resolve host `--ub-safe-*` values and fall back to `env(safe-area-inset-*)`.',
        ],
      },
      {
        type: 'stories',
        storyFile: 'foundation',
        stories: [
          { exportName: 'Overview', title: 'Tokens and portal overview' },
          { exportName: 'Spacing', title: 'Spacing scale' },
          { exportName: 'Elevation', title: 'Elevation roles' },
        ],
      },
      { type: 'heading', id: 'accessibility', text: 'Accessibility and motion' },
      {
        type: 'list',
        items: [
          'Focus styles use `ring-ring` and the control recipes expose visible focus rings. Native inputs own their id, ref, name, disabled and aria attributes.',
          'Overlays trap and restore focus, close on Escape once, lock body scroll and dismiss on a direct backdrop press.',
          'Motion is driven by CSS and disabled under `prefers-reduced-motion: reduce`; `forced-colors: active` keeps native control affordances visible.',
          'Directional view transitions use the types `minis-push`, `minis-pop` and `minis-tab`, and are disabled when reduced motion is requested.',
        ],
      },
      { type: 'heading', id: 'portals', text: 'Portals' },
      {
        type: 'paragraph',
        text: '`MinisPortal` and `MinisFloatingPortal` mount overlays into `[data-minis-portal-root]` under the provider so dialogs, sheets, popovers and tooltips inherit the active theme and accent tokens outside route transition containers.',
      },
    ],
  },
  guides: {
    slug: 'guides',
    title: 'Guides',
    description: 'Practical recipes for forms, overlays, routing and optional host integration.',
    blocks: [
      { type: 'heading', id: 'forms', text: 'Forms and validation' },
      {
        type: 'paragraph',
        text: 'Native fields accept `register()` directly. Stateful controls (`Switch`, `Slider`, `SegmentedControl`, `PinInput`, `CalendarStrip`, `Calendar`, `CalendarRange`, `DatePicker`, `DateInput`, `TimeInput` and `TimePicker`) follow the value contract and wire through `Controller`.',
      },
      {
        type: 'code',
        language: 'tsx',
        title: 'React Hook Form',
        code: 'import { Controller, useForm } from \'react-hook-form\'\nimport { Button, Field, Form, Input, Switch } from \'@macrox-pro/minis\'\n\ntype Values = { email: string; alerts: boolean }\n\nexport function Settings() {\n  const { register, control, handleSubmit } = useForm<Values>(\n    { defaultValues: { email: \'\', alerts: false } },\n  )\n  return (\n    <Form onSubmit={handleSubmit((values) => console.log(values))}>\n      <Field label="Email" error={undefined}>\n        <Input type="email" {...register(\'email\', { required: true })} />\n      </Field>\n      <Field orientation="horizontal" label="Alerts">\n        <Controller\n          name="alerts"\n          control={control}\n          render={({ field }) => (\n            <Switch checked={field.value} onCheckedChange={field.onChange} />\n          )}\n        />\n      </Field>\n      <Button type="submit">Save</Button>\n    </Form>\n  )\n}',
      },
      {
        type: 'paragraph',
        text: '`Field` merges description and error ids into `aria-describedby` and sets `aria-invalid` when an error is present. Use explicit matching ids and `htmlFor` for composed customs.',
      },
      { type: 'heading', id: 'overlays', text: 'Overlays and host Back' },
      {
        type: 'paragraph',
        text: 'Modal, Sheet, ActionSheet and Popover acquire the optional host Back button in LIFO order while open. Feed the binder by using `@macrox-pro/minis/unibridge` with its provider; standalone apps get a safe no-op and keep Escape and backdrop dismissal.',
      },
      {
        type: 'code',
        language: 'tsx',
        code: 'import { Button, Modal } from \'@macrox-pro/minis\'\nimport { useState } from \'react\'\n\nexport function DeleteDialog() {\n  const [open, setOpen] = useState(false)\n  return (\n    <>\n      <Button variant="destructive" onClick={() => setOpen(true)}>Delete</Button>\n      <Modal open={open} onOpenChange={setOpen} title="Delete item?">\n        <Button onClick={() => setOpen(false)}>Close</Button>\n      </Modal>\n    </>\n  )\n}',
      },
      { type: 'heading', id: 'routing', text: 'TanStack Router' },
      {
        type: 'paragraph',
        text: 'The optional `@macrox-pro/minis/router-tanstack` entry provides a history factory, a directional view transition helper and the host back-button bridge. When the app mounts under a subpath, pass the same basepath to the router.',
      },
      {
        type: 'code',
        language: 'tsx',
        code: "import { Outlet, RouterProvider, createRootRoute, createRoute, createRouter } from '@tanstack/react-router'\nimport { createMinisHistory, createMinisViewTransition, TanStackBackButtonBridge } from '@macrox-pro/minis/router-tanstack'\n\nconst rootRoute = createRootRoute({\n  component: () => <><TanStackBackButtonBridge /><Outlet /></>,\n})\nfunction Home() {\n  return <p>Home</p>\n}\nconst indexRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: Home })\n\nconst router = createRouter({\n  routeTree: rootRoute.addChildren([indexRoute]),\n  basepath: '/my-app',\n  history: createMinisHistory({ mode: 'browser' }),\n  defaultViewTransition: createMinisViewTransition(),\n})\n\n<RouterProvider router={router} />",
      },
      { type: 'heading', id: 'host-integration', text: 'Optional host integration' },
      {
        type: 'paragraph',
        text: 'Install `@unibridge/core` and `@unibridge/react` 0.4.4 or newer and import the provider from the optional subpath. It mirrors host color scheme and theme colors, forwards safe-area and viewport CSS variables, and supplies the guarded host Back binder used by overlays and router bridges.',
      },
      {
        type: 'code',
        language: 'tsx',
        code: 'import { MinisProvider } from \'@macrox-pro/minis/unibridge\'\n\n<MinisProvider colorScheme="auto">\n  <App />\n</MinisProvider>',
      },
      { type: 'heading', id: 'styling', text: 'Styling and composing' },
      {
        type: 'list',
        items: [
          'Compose existing MINIS components and layout primitives instead of duplicating their behavior.',
          'Use `className` for caller adjustments; recipes merge classes through `cn` and `tv`.',
          'Reuse semantic token utilities (`bg-surface`, `text-muted-foreground`, `gap-space-3`) so dark mode and accents follow automatically.',
          'Check the [Catalog](/components/) for live examples and generated props tables before writing custom wrappers.',
        ],
      },
    ],
  },
  catalog: {
    slug: 'components',
    title: 'Component catalog',
    description: 'Every shipped public component grouped by the nine locked catalog groups.',
    blocks: [
      {
        type: 'paragraph',
        text: 'The catalog groups components by primary purpose. Every public component exported from `@macrox-pro/minis` has a page with live examples rendered from the Storybook stories, copyable TSX source, a props table derived from the package TypeScript declarations and a Storybook link.',
      },
      { type: 'componentLinks' },
    ],
  },
}
