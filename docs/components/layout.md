# Layout — Component Analytics

Group-level **analytics** for Layout candidates in `@macrox-pro/minis`. Feeds owner decisions and later specs; it does **not** freeze the public API by itself. Index and posture: [`README.md`](./README.md).

| Field                                          | Value                                                                                                                                                                                                                            |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Group                                          | Layout                                                                                                                                                                                                                           |
| Status                                         | Layout principle locked (2026-12-20, recorded in `README.md`). `Stack` and `FixedBar` have a 40% Storybook-review implementation; owner correction stays open.                                                                   |
| Spec template (after decisions)                | `docs/plans/component-spec-template.md`                                                                                                                                                                                          |
| Implementation path (only after approved spec) | `packages/minis/src/components/ui/` (one file per component)                                                                                                                                                                     |
| Last research                                  | 2026-12-20 (Telegram UI Layout/Navigation, VKUI FixedLayout/SplitLayout, shadcn Sidebar/Drawer, HeroUI, daisyUI, Bootstrap, MUI, Mantine, Ant Design, Chakra, Radix, Tailwind v4, Telegram WebApps, installed `@unibridge/core`) |

**Hard rules (from `AGENTS.md`):** no invented components, tokens, or visual sizes; Stop-and-Ask when visual refs / variant values / platform UX are missing; laconic public names. Cross-group posture: [`README.md`](./README.md).

**Reading guide:** sections labeled **Verified** describe other libraries or locally installed code. Open-question leans are analyst proposals until the owner decides.

---

## Locked principle (owner decision 2026-12-20)

Recorded in [`README.md`](./README.md) → **Locked design decisions → Layout principle**. Short form:

- Layout is CSS in the document flow. No app shell, screens, panels, or navigation stacks.
- Navigation belongs to the router (`docs/decisions/0004-routing-adapter-and-tanstack.md`); the host shell keeps `Header`, `Back`, and bottom host buttons (`docs/decisions/0006-headless-host-controls.md`). Layout may render the in-app `NavBar` with caller-owned slots; host fallback controls stay app-owned (for example `ControlSlot` in `NavBar` `leading`) without taking ownership of the host shell.
- Desktop versus mobile is width (media or container queries), never platform detection. One UI and one UX.
- Layout scope: `Stack`, `FixedBar`, `NavBar`, `Split`, and the safe-area utilities. Safe-area spacing stays in styles (`pt-safe-*`); no component. Owner locked `Split` on 2026-12-21 as the desktop layout with menu on the left and content on the right.
- Not in Layout: `Box` / `Flex` / `Container` / `Spacer` / `AppShell` equivalents; width-driven components use CSS media/container queries, and any JS breakpoint hook stays the existing internal one decided for adaptive split, not a new Layout API.
- Open until the `FixedBar` spec: default positioning (sticky vs fixed), background defaults, default side.

---

## Research notes (verified)

No px/rem/token values are chosen for Minis here. Anything not confirmed from primary docs or installed source is **UNVERIFIED** / **Open**. Russian-language library quotes are translated paraphrases.

### 1. Telegram UI (`@telegram-apps/telegram-ui`)

**Sources (fetched 2026-12-20):** `src/components/Layout/` tree; `FixedLayout/FixedLayout.tsx`; `FixedLayout/FixedLayout.module.css`; `Tabbar/Tabbar.tsx`; `src/components/Navigation/` tree.

**Verified:**

- The Layout group holds exactly two components: `FixedLayout` and `Tabbar`. No `Header`, `Footer`, `Container`, `Stack`, `Box`, or shell component exists in the kit.
- `FixedLayout` JSDoc (paraphrase): a flexible way to create a layout fixed to the top or bottom, for headers, footers, or any element that should remain in view regardless of scrolling content. Props: `Component` (default `div`), `vertical?: 'top' | 'bottom'` (default `bottom`). No `filled` / `useParentWidth` props.
- `FixedLayout.module.css`: `.wrapper` is `position: fixed; left: 0; right: 0;`; `--top` adds `top: 0`; `--bottom` adds `bottom: 0` and `padding-bottom: var(--tgui--safe_area_inset_bottom)`. No z-index. No background by default.
- `Tabbar` renders a `FixedLayout` (described as usually at the bottom of the screen) and holds `Tabbar.Item` children.
- The Navigation group is Breadcrumbs, CompactPagination, Link, Pagination, SegmentedControl, TabsList. An in-app header is not a kit component.

**Why for Minis:** the primary Mini App kit keeps Layout minimal (one fixed primitive plus one bar) and leaves in-flow structure to utilities — supports the locked principle and the two-export scope.

### 2. VKUI (`@vkontakte/vkui`)

**Sources (fetched 2026-12-20):** [FixedLayout docs](https://vkui.io/components/fixed-layout/); [FixedLayout.tsx](https://github.com/VKCOM/VKUI/blob/master/packages/vkui/src/components/FixedLayout/FixedLayout.tsx); [FixedLayout.module.css](https://github.com/VKCOM/VKUI/blob/master/packages/vkui/src/components/FixedLayout/FixedLayout.module.css); [SplitLayout docs](https://vkui.io/components/split-layout).

**Verified:**

- `FixedLayout` pins content to the top or bottom edge with respect to the header height and system insets; it uses `position: fixed`, not sticky, because of the minimum supported browser versions. It is out of flow, and their own example compensates with `<Spacing size={40} />`.
- Props: `vertical: 'top' | 'bottom'` (no default), `filled` (optional content background), `useParentWidth` (measures the parent on mount and on `window.resize`), `Component`.
- Deprecated since v8.0.0, to be removed in v10.0.0. Replacement: `Box` with `position="sticky"` plus `insetBlockStart` / `insetBlockEnd`, with a warning that a sticky element stays in the document flow (element order matters for a bottom bar).
- CSS module: `.host` is `position: fixed` with `z-index: var(--vkui_internal--z_index_fixed_layout)` and horizontal safe-area padding; `.verticalBottom` adds bottom safe-area padding; `.filled` uses `--vkui--color_background_content`.
- `SplitLayout` / `SplitCol` adaptivity is conditional rendering through `useAdaptivityConditionalRender` (JS), not CSS.

**Why for Minis:** VKUI itself migrated fixed → sticky; `useParentWidth` exists to compensate `fixed` and is unnecessary under sticky. VKUI navigation shells (Epic / View / Panel / Root) stay excluded per owner direction of 2026-12-16 (recorded in `typography.md`).

### 3. Tailwind-first kits and shadcn/ui

**Sources (fetched 2026-12-20):** [shadcn Sidebar](https://ui.shadcn.com/docs/components/sidebar), [shadcn Drawer](https://ui.shadcn.com/docs/components/drawer), [use-mobile registry JSON](https://ui.shadcn.com/r/styles/new-york-v4/use-mobile.json); [HeroUI Navbar v2→v3 migration](https://www.heroui.com/docs/components/navbar); [daisyUI navbar](https://daisyui.com/components/navbar/), [drawer](https://daisyui.com/components/drawer/), [dock](https://daisyui.com/components/dock/); [Bootstrap navbar](https://getbootstrap.com/docs/5.3/components/navbar/).

**Verified:**

- shadcn/ui ships no layout wrappers except the behavioral `Sidebar`: a desktop sidebar with a mobile `Sheet` switch, `MOBILE_BREAKPOINT = 768` (`window.innerWidth < 768`), variants `sidebar` / `floating` / `inset`, collapsible `offcanvas` / `icon` / `none`.
- shadcn Drawer guidance: combine `Dialog` (desktop) and `Drawer` (mobile) into a responsive dialog; the Drawer is built on Base UI's drawer primitive (formerly Vaul).
- HeroUI v3 removed `Navbar`: build navigation bars manually with native HTML elements and Tailwind classes; `position` variants become `sticky` / `fixed` classes.
- daisyUI `navbar` sets no position itself (examples keep it static). `drawer` is hidden by default and shown on desktop with `lg:drawer-open`. `dock` "sticks to the bottom of the screen" (bottom navigation) and needs `viewport-fit=cover` for iOS insets.
- Bootstrap: placement via `fixed-top` / `fixed-bottom` / `sticky-top` / `sticky-bottom` utilities; fixed navbars "may require custom CSS (e.g., `padding-top` on the `<body>`) to prevent overlap."

**Why for Minis:** the Tailwind-first ecosystem expresses chrome positioning with utilities and keeps components behavioral; matches Minis utilities (`bg-header`, `sticky`, `fixed`) and the no-shell scope.

### 4. General kits — MUI, Mantine, Ant Design, Chakra, Radix

**Sources (fetched 2026-12-20):** [MUI Stack API](https://mui.com/material-ui/api/stack/), [App Bar](https://mui.com/material-ui/react-app-bar/), [Drawer](https://mui.com/material-ui/react-drawer/), [breakpoints](https://mui.com/material-ui/customization/breakpoints/); [Mantine AppShell](https://mantine.dev/core/app-shell/); [Ant Layout](https://ant.design/components/layout); [Chakra Container](https://chakra-ui.com/docs/components/container); [Radix Container](https://www.radix-ui.com/themes/docs/components/container).

**Verified:**

- MUI `Stack`: `direction` default `'column'`, accepts responsive arrays/objects; `spacing` default `0`; `useFlexGap` switches to CSS gap. Fixed `AppBar` guidance leads with "Use `position="sticky"` instead of fixed," then a spacer `Toolbar` or `theme.mixins.toolbar`. `Drawer` defaults to `temporary`; "Permanent navigation drawers are the recommended default for desktop." Default breakpoints: sm 600, md 900, lg 1200, xl 1536.
- Mantine `AppShell`: "Responsive shell for your application with header, navbar, aside and footer." `header`/`footer` configs carry `height` and `offset` (whether the section pushes `main`); `navbar`/`aside` carry `width`, `breakpoint`, and `collapsed: { desktop, mobile }`.
- Ant `Layout` (`Header` / `Sider` / `Content` / `Footer`) is in the normal flow by default; sticky/fixed appear only as separate demos; `Sider` collapses below its `breakpoint` prop.
- Chakra `Container` default `maxWidth` `8xl` (90rem / 1440px). Radix `Container` sizes 1–4 map to 448 / 688 / 880 / 1136px (default 4); `size` accepts responsive objects.

**Why for Minis:** general kits either own the shell (`AppShell`, `Layout`) or provide in-flow primitives; sticky-over-fixed is repeated guidance; none of it requires Minis to ship a shell where the host owns chrome.

### 5. Tailwind CSS v4 primitives

**Sources (fetched 2026-12-20):** [Responsive design](https://tailwindcss.com/docs/responsive-design) (including the container-queries section), [height](https://tailwindcss.com/docs/height).

**Verified:**

- Mobile-first: unprefixed utilities apply everywhere; `md:` and up apply from the min-width. Default breakpoints: sm 40rem (640px), md 48rem (768px), lg 64rem (1024px), xl 80rem (1280px), 2xl 96rem (1536px).
- Container queries: `@container` marks an inline-size container; `@sm:` … variants (16rem–80rem table) style children by the parent's width, making "components more portable and reusable since they adapt to the actual space available."
- Viewport-height utilities: `h-dvh` / `min-h-dvh` track the dynamic viewport ("changes as the browser UI expands or contracts"); `h-svh` / `h-lvh` are the small/large extremes.

**Why for Minis:** width-based adaptivity needs no runtime; `min-h-dvh` is the correct full-height root under mobile browser UI.

### 6. Telegram platform and `@unibridge/core` safe area (installed source)

**Sources (fetched 2026-12-20):** [Telegram WebApps](https://core.telegram.org/bots/webapps); installed `node_modules/@unibridge/core/dist/safe-area-*.js` and `dist/types/safe-area.d.ts`.

**Verified:**

- Telegram: `viewportHeight` "should not be used to pin interface elements to the bottom of the visible area" (its refresh rate is too low); use `viewportStableHeight` / `--tg-viewport-stable-height` for stable layout. `contentSafeAreaInset` is the inset free from overlapping Telegram UI elements; the fullscreen header stays transparent and its color should still be set.
- `@unibridge/core` safe-area layers: `device` (hardware/OS) plus `content` (host chrome), with `total` as the per-edge sum — "what app content should pad against." CSS vars: `--ub-safe-<edge>` (total) plus `--ub-safe-device-*` and `--ub-safe-content-*`. Precedence: developer override → host layers → CSS `env(safe-area-inset-*)`. `clampVkInsets` zeroes VK bottoms above 150px (virtual keyboard guard).
- Minis `tokens.css` maps `--minis-safe-<edge>` to `--ub-safe-<edge>` then `env(...)`, so `pt-safe-top` / `pb-safe-bottom` already include the host content inset.

**Why for Minis:** a bottom `FixedBar` pads with `pb-safe-bottom` and clears host controls automatically; height stays on CSS (`min-h-dvh`), never JS viewport polling.

### 7. Local verification (installed code)

**Verified 2026-12-20:**

- `cn` 0.5.2 `twMerge` resolves position and flex-direction overrides in the caller's favor: `sticky top-0` + `fixed inset-x-0 top-0` → `fixed inset-x-0 top-0`; `flex flex-col` + `flex-row` → `flex-row`. A `FixedBar` recipe can default to sticky while a caller passes `fixed` classes.
- The playground shell already follows the principle: `min-h-dvh`, safe-area utilities on the root, `sticky top-0 z-10 … bg-header` header, `main mx-auto max-w-2xl p-4` (`apps/playground/src/app.tsx`).

---

## NavBar (owner direction 2026-12-28)

The owner accepted the NavBar plan on 2026-12-28 and approved the component spec on 2026-12-28, recording the public contract in [ADR 0013](../decisions/0013-navbar.md) (accepted).

- **Model:** one compound `NavBar` in Layout composing `FixedBar` in JSX (`side="top"`, root `data-slot="nav-bar"`) with caller-owned `leading`, `title`, and `actions` slots. Public exports are `NavBar`, `navBarVariants`, and `NavBarProps`. No preset back component is added.
- **Width:** width is the only layout input. CSS `md` (48rem) viewport media queries, one DOM, one alignment, no platform detection, and no new JS breakpoint hook. Container queries are not used in v1.
- **Split harmony:** the caller chooses one of two placements with no placement prop on `NavBar`: above `Split` in a column frame (full width across sidebar and content, with the menu and content starting below it) or inside `Split` `content` (fills the fluid content column beside the menu). Put `NavBar` inside the `Split` `content` prop (or a wrapper inside it), not as bare `Split` children: bare children render in the split root row beside the menu rather than the content column. Both placements work with `menuPosition` `start` and `end`, stay pinned or scroll correctly, and at narrow width keep `NavBar` at the top while `Split` stacks content above the menu/Tabbar; neither overlaps the desktop menu or overflows horizontally. `Split` does not render bars itself. Keep the default `position="sticky"` when `NavBar` is inside `Split` content; `position="fixed"` is viewport-anchored (`inset-x-0 top-0`) and would span over the sidebar, so reserve `fixed` for full-width/viewport shells.
- **Back ownership (2026-12-29 update):** `NavBar` has no `back`/`backLabel` props, `NavBarBackPolicy`, `ControlSlot`/`useControl`/`useBackButton`/`useHostBackButton`, mode policy, or unibridge import. Apps compose any fallback control in `leading`, for example `@unibridge/react` `ControlSlot` with the existing Minis `IconButton` and a Tabler icon; native mode makes `ControlSlot` render null, avoiding duplicates. Fullscreen/host-shell state stays app-level through unibridge 0.4.2's read-only `useFullscreen()` or native/DOM commands (ADR 0005, ADR 0015); `NavBar` consumes none. The earlier 2026-12-28 policy paragraph is superseded by ADR 0013's dated update.
- **Style baseline:** existing tokens only. Row `min-h-control-lg` with `px-space-3 py-space-2` and `gap-space-2` (`md:px-space-4`, `md:gap-space-3`); full-width root with `pl-safe-left pr-safe-right` and no own radius; filled `FixedBar` top surface unchanged; title wrapper `min-w-0 flex-1 truncate` around a caller-owned heading role (baseline `<Subheadline weight="2">`). An app-composed back control in `leading` can use `IconButton` `md` with a Tabler icon. No new tokens, shadows, motion, or custom focus styles.
- **Accessibility and safe area:** the root `div` inherits `FixedBar`; callers forward `role`/ARIA props and no landmark is forced; DOM/focus order is leading → title → actions; `pt-safe-top` comes from `FixedBar` with spacing kept off that root so it is never merged away.

Remaining spec-level choices follow the accepted owner direction: viewport `md` with CSS-only layout (D5), root `div` without a forced landmark (D9), and horizontal safe-area padding on the bar (D10). Any visual need outside the style baseline returns to the owner under Stop-and-Ask.

---

## Open questions (need owner decisions before specs)

| Topic                                | Lean                                                                                                                                                 | Why still open                                                                                                                                                                |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FixedBar` default side              | `top`                                                                                                                                                | Telegram UI defaults `bottom`, but a top bar is the common Minis surface; owner call                                                                                          |
| `FixedBar` default positioning       | `sticky` (in flow); `fixed` through `className`                                                                                                      | VKUI's own migration and MUI guidance support sticky; needs owner confirmation and a minimum-webview floor                                                                    |
| `FixedBar` background                | `bg-header` / `bg-bottom-bar` by side vs transparent                                                                                                 | Telegram UI ships transparent; VKUI `filled` is opt-in; owner taste decides                                                                                                   |
| `FixedBar` visuals                   | height, padding, border, shadow                                                                                                                      | No Minis references yet — Stop-and-Ask                                                                                                                                        |
| `Stack` surface                      | `direction` only (rest utilities) vs typed `gap`/`align`/`justify`                                                                                   | Typed responsive spacing would need a new spacing-token category (Stop-and-Ask); `tv` has no responsive variants (recorded in `typography.md`)                                |
| Content width on desktop             | caller-owned (`max-w-*`) vs a container token                                                                                                        | Playground uses `max-w-2xl`; a token would be a new category                                                                                                                  |
| Shared "desktop" breakpoint          | `NavBar` reuses `md` 48rem via CSS `md:` (owner direction 2026-12-28); adaptive split keeps 840px for navigation                                     | Tailwind `md` is 768px (shadcn's mobile floor); NavBar uses viewport CSS media queries with no new JS hook, while adaptive split's 840px stays a separate navigation decision |
| `NavBar` back ownership (2026-12-29) | Caller-owned `leading` composition; no NavBar back policy, props, or unibridge import (Q-M1)                                                         | Host fallback controls belong to the app through `ControlSlot`; NavBar stays a pure Layout UI component without platform policy                                               |
| `NavBar` title and style baseline    | Project style baseline from existing tokens (owner direction 2026-12-28): single-line truncate, one alignment, `<Subheadline weight="2">` example    | Visual needs outside the baseline (two-line title, new spacing/radius/shadow/control size) return to the owner under Stop-and-Ask                                             |
| `NavBar` root and safe area          | Root `div[data-slot=nav-bar]` inherits `FixedBar`; caller forwards `role`/ARIA; horizontal safe-area padding on the bar (owner direction 2026-12-28) | No forced landmark avoids nested banners; `FixedBar` has no polymorphic root; no second safe-area runtime                                                                     |
| Minimum webview floor                | UNVERIFIED                                                                                                                                           | VKUI chose `fixed` for old browsers; the Minis floor is not recorded anywhere                                                                                                 |
| `FixedBar` spec corners              | z-index token, `scroll-padding` for anchors, per-bar `view-transition-name`                                                                          | Current transitions animate the whole root, so bars animate with the page                                                                                                     |
