# Typography — Component Catalog

Group inventory for planned Typography components in `@macrox-pro/minis`. Part of the living catalog under [`docs/components/`](./README.md) (general overview, naming, and group index live there).

| Field | Value |
| --- | --- |
| Group | Typography |
| Status | Draft |
| Spec template | `docs/plans/component-spec-template.md` |
| Implementation path (when approved) | `packages/minis/src/components/ui/` |
| Last research | 2026-12-16 (Telegram UI, Apple HIG, shadcn, Radix, M3/MUI, VKUI typography-only, WeChat / WeUI / TDesign, Tailwind Variants) |

**Hard rules (from `AGENTS.md`):** no invented components, tokens, or visual sizes; Stop-and-Ask when visual refs / variant values / platform UX are missing; laconic public names. Cross-group rules: [`README.md`](./README.md).

---

## Planned members

| Export | Role (short) |
| --- | --- |
| `Typography` | Shared base contract (props/role); not a consumer-facing “style” by itself |
| `LargeTitle` | Major page / screen title |
| `Title` | Page / section heading with three emphasis levels |
| `Headline` | Prominent section heading |
| `Subheadline` | Secondary heading; size via `level` |
| `Text` | General-purpose body / paragraph / label text |
| `Caption` | Small descriptive label / annotation; size via `level` |

**Naming note:** Export nouns match the owner list and Telegram UI (`LargeTitle`, `Title`, `Headline`, `Subheadline`, `Text`, `Caption`) and align with Apple HIG text-style vocabulary. Prefer these over M3/VKUI renames unless the owner asks.

---

## Research notes (verified)

Research informs contracts only. **No px/rem/token values are adopted here.** Anything not confirmed from primary docs or source is marked **UNVERIFIED** / **Open**.

### 1. Telegram UI (`@telegram-apps/telegram-ui`)

**Sources:** GitHub source files (fetched 2026-12-16):

- `src/components/Typography/Typography.tsx`
- `LargeTitle.tsx`, `Title.tsx`, `Headline.tsx`, `Subheadline.tsx`, `Text.tsx`, `Caption.tsx`
- `Typography.module.css`, `Title.module.css`

**Verified API shape:**

| Piece | Verified |
| --- | --- |
| Shared base | `Typography` with `weight?: '1' \| '2' \| '3'` (default `'3'`), `caps?: boolean`, `Component?: ElementType` (default `'span'`), `plain?: boolean` (default `true`) |
| `LargeTitle` | Defaults `Component` to `'h1'`; no `level` |
| `Title` | `level?: '1' \| '2' \| '3'` (default `'2'`); maps tags `1→h2`, `2→h3`, `3→h4`; `Component` overrides |
| `Headline` | Defaults `Component` to `'h5'`; no `level` |
| `Subheadline` | `level?: '1' \| '2'` (default `'1'`); defaults `Component` to `'h6'` |
| `Text` | Omits `plain` from props type; defaults `Component` to `'span'` |
| `Caption` | Omits `plain`; `level?: '1' \| '2'` (default `'1'`); defaults `Component` to `'span'` |
| Sizing | CSS variables only (e.g. `--tgui--title1--font_size`); **no numeric sizes copied into this catalog** |
| Weights | CSS maps to `--tgui--font_weight--accent{1,2,3}`; **numeric CSS weight values UNVERIFIED** here |

**Source & why for Minis:** Owner’s planned set is this exact six-component + base shape. Minis should treat Telegram UI as the **primary contract reference** for names, defaults, and `level` axes — then adapt implementation to Minis invariants (React 19 direct `ref`, `tv`/`cn`, tokens via Minis theme — not Telegram CSS modules / `forwardRef`).

### 2. Apple HIG — Dynamic Type / SF text styles

**Source:** [Apple Human Interface Guidelines — Typography](https://developer.apple.com/design/human-interface-guidelines/typography) (fetched 2026-12-16).

**Verified:**

- System **text styles** form a hierarchy: Large Title, Title 1 / 2 / 3, Headline, Body, Callout, Subhead, Footnote, Caption 1 / 2 (tables under iOS/iPadOS Dynamic Type sizes).
- Text styles combine weight, size, and leading; they scale with Dynamic Type / accessibility sizes.
- Guidance: maintain relative hierarchy when text size changes; keep truncation minimal at large sizes; prefer readable weights over ultralight/thin for small text.

**Source & why for Minis:** Mini Apps often mirror iOS hierarchy. Naming alignment (Large Title → `LargeTitle`, Title levels → `Title` + `level`, Headline, Subheadline ≈ Subhead, Caption levels) is intentional. Adopt **hierarchy + a11y intent**; do **not** copy Apple point sizes into Minis tokens without an approved visual spec. Full Dynamic Type wiring is **Open** (host/WebView constraints UNVERIFIED).

### 3. shadcn/ui typography

**Sources:**

- [shadcn/ui Typography (v3 docs)](https://v3.shadcn.com/docs/components/typography) — class recipes on native `h1`–`h4`, `p`, lead/large/small/muted; **no installable Typography component**.
- [ui.shadcn.com Typeset](https://ui.shadcn.com/docs/components/typography) — container CSS for rendered markdown (`typeset`), separate from UI role components.
- [shadcn-ui/ui#315](https://github.com/shadcn-ui/ui/issues/315) — maintainers: typography-as-component is a poor fit for a copy-paste kit.

**Source & why for Minis:**

| Practice | Adopt? | Why |
| --- | --- | --- |
| Laconic semantic HTML + utility classes | Partially | Implementation may use Tailwind classes via `tv`; public API stays named components |
| No Typography *components* | **No** | Minis is a published UI kit with an explicit planned set; shadcn’s non-goal does not apply |
| Separate prose / markdown typeset | Later / out of Typography UI group | Do not conflate `Text`/`Title` with article `prose`/`typeset` |

### 4. Radix Themes — `Text` / `Heading` / type scale

**Sources:**

- [Text](https://www.radix-ui.com/themes/docs/components/text)
- [Heading](https://www.radix-ui.com/themes/docs/components/heading)
- [Theme → Typography](https://www.radix-ui.com/themes/docs/theme/typography)

**Verified:**

- `Text` default element `span`; `as` is semantic only (`span` | `div` | `label` | `p`) and does not change appearance.
- `Heading` default `h1`; `as` chooses `h1`–`h6` without changing visual size; visual size is a separate `size` scale (1–9) shared with `Text`.
- Shared `weight`, plus `align`, `trim`, `truncate`, `wrap`, `color`, `highContrast`.

**Source & why for Minis:**

| Practice | Adopt? | Why |
| --- | --- | --- |
| Semantic element independent of visual style | **Yes** | Same problem Telegram solves with `Component` (+ `level` tag map on `Title`). Critical for a11y outlines in Mini Apps |
| Polymorphic prop | **Yes** as `Component` | Matches owner list + Telegram; Radix’s `as` is equivalent — prefer one name (`Component`) for consistency with the planned Telegram-aligned API |
| Primary API = numeric `size` 1–9 | **No** (as primary) | Conflicts with named roles (`LargeTitle`…) already chosen; a raw size scale would duplicate the hierarchy |
| `truncate` / `trim` / `wrap` | **Open** | Useful corner cases; not in owner list — Stop-and-Ask before adding to the public contract |
| Named weight tokens (`light`…`bold`) | **Open** | Clearer than Telegram’s `'1'\|'2'\|'3'`; decide at spec time |

### 5. Material Design 3 / Material UI

**Sources:**

- [M3 Typography — applying type](https://m3.material.io/styles/typography/applying-type)
- [M3 type scale tokens](https://m3.material.io/styles/typography/type-scale-tokens)
- [MUI React Typography](https://mui.com/material-ui/react-typography/)
- [MUI Typography API](https://mui.com/material-ui/api/typography/)

**Verified:**

- M3 roles: display, headline, title, body, label × large/medium/small (plus emphasized set).
- MUI: single `<Typography variant=…>` with `component` / `variantMapping`; style ≠ DOM element; a11y: rem units, don’t skip heading levels, contrast.

**Source & why for Minis:**

| Practice | Adopt? | Why |
| --- | --- | --- |
| Visual variant ≠ semantic element | **Yes** | Reinforces `Component` / level-tag mapping |
| Don’t skip heading levels in the document | **Yes** (guidance) | Specs and stories should demonstrate outline-safe usage |
| rem-based sizing when tokens exist | **Yes** (when implementing) | Matches MUI a11y guidance; concrete rem values **Open** until visual tokens are approved |
| Single mega-`Typography` + `variant` enum | **No** | Owner + Telegram prefer discrete named exports; clearer tree-shaking and docs |
| Rename to M3 `display` / `label` | **No** | Breaks Telegram/Apple naming alignment for Mini Apps |

### 6. React + Tailwind v4 + `tailwind-variants`

**Sources:**

- [Tailwind Variants — Tailwind CSS v4](https://www.tailwind-variants.org/docs/tailwind-v4)
- [Tailwind Variants — TypeScript / `VariantProps`](https://www.tailwind-variants.org/docs/typescript)
- Minis `packages/minis/src/lib/cn.ts` — `tv = createTV({ twMerge })`, `defineVariants` from `tailwind-variants/lite`

**Verified practices:**

- Put `level` / `weight` (etc.) in a `tv` recipe; type props with `VariantProps`.
- Ensure recipe files are in Tailwind v4 `@source` scan paths.
- Prefer responsive prefixes in class strings (TV’s old `responsiveVariants` removed).

**Source & why for Minis:** Mandatory implementation path per `AGENTS.md` / `ARCHITECTURE.md`. Catalog stays props-only; recipes appear only in approved component specs. Use React 19 `React.ComponentProps<'…'>` + direct `ref` — **do not** copy Telegram UI’s `forwardRef`.

### 7. VKUI (`@vkontakte/vkui`) — Typography only

**Sources (verified 2026-12-16):**

- GitHub [VKCOM/VKUI](https://github.com/VKCOM/VKUI) — `packages/vkui/src/components/Typography/` (`Typography.tsx`, `DisplayTitle`, `Title`, `Headline`, `Text`, `Paragraph`, `Subhead`, `Footnote`, `Caption`, `EllipsisText`)
- Official docs: [Title](https://vkui.io/components/title/), [DisplayTitle](https://vkui.io/components/display-title/), [Headline](https://vkui.io/components/headline/), [Caption](https://vkui.io/components/caption/), and archived overview [Typography (v7.7.1)](https://vkui.io/7.7.1/components/typography/)

#### Explicit exclusion — VKUI navigation (do not adopt)

**Do not study, recommend, or port** VKUI navigation / structure patterns such as **Epic, View, Panel, Root**, and related iOS-style mobile-app navigation shells into Minis.

**Source & why for Minis:** Owner direction (2026-12-16): those patterns poorly copy native iOS app navigation into a web UI kit. Minis already owns navigation via router-agnostic adapters / adaptive Split plans — keep VKUI research strictly on **Typography / text**. This exclusion is permanent unless the owner reverses it.

#### Verified Typography surface

| Export | Role (from source JSDoc / docs) | Levels | Default `Component` |
| --- | --- | --- | --- |
| `Typography` | Shared base | — | `span` |
| `DisplayTitle` | Large / display headings (covers, intro) | `'1'…'4'` (default `'1'`) | `span` |
| `Title` | Page / major section titles | `'1'…'3'` (default `'1'`) | `span` |
| `Headline` | Subtitles / accent section text | `'1'…'2'` (default `'1'`) | `span` |
| `Text` | Primary set text | — | `span` |
| `Paragraph` | Main body text (`normalize` default **false**) | — | `span` |
| `Subhead` | Level-2 subtitle style | — | `span` |
| `Footnote` | Primary captions / footnotes; optional `caps` | — | `span` |
| `Caption` | Small labels; levels + optional `caps` | `'1'…'3'` (default `'1'`) | `span` |
| `EllipsisText` | Truncation helper (`maxWidth`, `maxLines`) | — | `span` |

**Shared base props (verified in `Typography.tsx`):** `Component`, `weight?: '1'\|'2'\|'3'`, `useAccentWeight?`, `normalize?` (margin reset), `inline?`, `align?: 'start'\|'center'\|'end'`, plus `render` / root-ref helpers on the VKUI root primitive.

**Docs note (v7.7.1 overview):** `level` is a visual hierarchy akin to heading ranks (larger → smaller); `weight` `'3'` is regular and `'1'` is heaviest (token family `--vkui--font_weight_base[1,2,3]`). Token **numeric** font sizes remain theme-specific — **not copied** into Minis.

**Name mapping vs Minis planned set (informative only):**

| Minis (planned) | Closest VKUI | Notes |
| --- | --- | --- |
| `LargeTitle` | `DisplayTitle` | VKUI uses Display* naming + 4 levels; Minis keeps Telegram/Apple `LargeTitle` |
| `Title` | `Title` | Both have 3 levels; VKUI default level `'1'`, Telegram/Minis-planned default `'2'` |
| `Headline` | `Headline` | VKUI adds `level` 1–2; Telegram/Minis-planned Headline has **no** level |
| `Subheadline` | `Subhead` | Spelling differs (`Subheadline` vs `Subhead`) |
| `Text` | `Text` + separate `Paragraph` | VKUI splits set text vs paragraph margins |
| `Caption` | `Caption` (+ `Footnote`) | VKUI Caption has **3** levels; Telegram/Minis-planned has **2**; Footnote is extra |

**Source & why for Minis (Typography only):**

| Practice | Adopt? | Why |
| --- | --- | --- |
| Named role components + shared `Typography` | Already adopted (A1) | Reinforces Telegram-aligned structure; do not rename Minis set to VKUI’s `DisplayTitle` / `Subhead` / `Footnote` without owner ask |
| Polymorphic `Component` (default often `span`) | Already adopted (A2) | Same pattern; Minis still follows Telegram **semantic defaults** (`h1`/`h5`/…) where the owner listed them — VKUI’s span-default for titles is weaker for outlines unless `Component` is set |
| `level` on Title / Caption / Headline | Partial | Keep Title 3 + Caption/Subheadline 2 per owner/Telegram; **do not** add Headline levels or Caption level `'3'` / DisplayTitle 4 without approval |
| `normalize` / `inline` / `align` | **Open** | Useful layout controls; overlaps Telegram `plain`; Stop-and-Ask |
| `weight` + `useAccentWeight` | **Open** | Same numeric weight idea as Telegram; accent-weight split is VKUI-specific — defer |
| Separate `Paragraph` vs `Text` | **Deferred** | Owner list has single `Text`; paragraph margins can be `Component="p"` + spacing utilities later |
| `Footnote` as distinct export | **Deferred** | Overlaps Caption; Apple/WeChat also have footnote-sized copy — only add if owner names it |
| `EllipsisText` / multi-line clamp | **Open** | Useful corner case; keep out of v1 Typography roles unless requested |
| Density / compact adaptivity hooks | **Deferred** | VKUI `useAdaptivity` density forks — Minis host theme path differs; needs explicit design |
| Epic / View / Panel / Root navigation | **Not adopted** | Explicit owner exclusion (see above) |

### 8. WeChat Mini Program — design guide, WeUI, TDesign

**Sources (verified 2026-12-16):**

1. **Official WeChat Mini Program Design Guidelines** — [EN](https://developers.weixin.qq.com/miniprogram/design/?lang=en) / [ZH](https://developers.weixin.qq.com/miniprogram/design/) (last edited 2026-04-20). Section **V. Visual Standards → 5.1 Fonts**: use the **device system font**; common sizes **22, 17, 15, 14, 12 (pts)** with scenario table in the guide UI (scenario→style mapping images; exact style names in the live page are image-based — textual role labels below marked carefully).
2. **WeUI** — official WeChat Design Team UI for WeChat web / Mini Programs: [Tencent/weui](https://github.com/Tencent/weui), preview [weui.io](https://weui.io); Mini Program style port [Tencent/weui-wxss](https://github.com/Tencent/weui-wxss) (`dist/style/weui.wxss` inspected). Companion component lib: [wechat-miniprogram/weui-miniprogram](https://github.com/wechat-miniprogram/weui-miniprogram) (docs state WeUI-based Mini Program components; **no dedicated Typography React API** verified — styles are CSS class recipes).
3. **TDesign Mini Program Typography** — Tencent design system for WeChat Mini Program: [Typography docs](https://tdesign.tencent.com/miniprogram/components/typography) (`t-title`, `t-text`, `t-paragraph`; since 1.15.0). Cross-check design fonts overview: [TDesign Fonts](https://tdesign.tencent.com/design/fonts-en).

#### Verified WeChat design-guide practices (typography)

| Practice | Verified | Notes |
| --- | --- | --- |
| Match **system fonts** of the device | Yes — official design guide §5.1 | Do not invent a brand typeface for Minis without approval |
| Compact size ladder: 22 / 17 / 15 / 14 / 12 pt | Yes — guide lists these as common sizes | **Do not adopt numeric values as Minis tokens** without design refs; cite only as external scale |
| Scenario-specific type roles | Partially | Guide shows a scenario table (images). Secondary PDF dumps name styles like Headline / Title / Body / Desc / Footnote — treat named WCTextStyle* labels from non-official mirrors as **UNVERIFIED** unless re-confirmed from the live WeChat doc assets |

#### Verified WeUI CSS patterns (class recipes, not components)

From `weui-wxss` / `weui.wxss` (implementation evidence — sizes are WeUI’s, **not** Minis tokens):

| Class / context | Verified CSS (qualitative) |
| --- | --- |
| `page` | `font-family: system-ui, -apple-system, Helvetica Neue, sans-serif`; `line-height: 1.6` |
| `.weui-msg__title`, `.weui-form__title`, `.weui-article__h1` | ~22px, weight 500 |
| `.weui-article__h2` | ~20px, weight 500 |
| Body / cell / dialog / media title | often ~17px |
| `.weui-panel__hd` / some chrome | ~15px |
| Secondary / tips / media desc | ~14px |
| Extra tips / cell desc / footer text | ~12px |
| Truncation | `.weui-media-box__title` / `__desc` use ellipsis / line-clamp patterns |

WeUI is **style-oriented** (classes on native structure), closer to shadcn class recipes than to Telegram/VKUI named React typography exports.

#### Verified TDesign Mini Program Typography API

| Component | Role | Key props (docs) |
| --- | --- | --- |
| `t-title` / Title | Heading | `level`: `h1`…`h6` (default `h1`); `ellipsis`; `content` |
| `t-text` / Text | Inline / rich text flags | `strong`, `italic`, `underline`, `delete`, `code`, `mark`, `keyboard`, `disabled`, `theme` (`primary`/`secondary`/`success`/`warning`/`error`), `ellipsis`, `copyable` |
| `t-paragraph` / Paragraph | Block body | `ellipsis` (incl. expandable / row clamp) |

**Source & why for Minis:**

| Practice | Adopt? | Why |
| --- | --- | --- |
| Prefer **system / host** fonts over shipping a WeChat/PingFang stack | **Yes** (guidance) | Official WeChat guide + Mini App hosts already control fonts; Minis should theme via host/Unibridge, not embed WeChat fonts |
| Keep a **small** role ladder (few steps, clear hierarchy) | **Yes** (guidance) | Aligns with owner’s six roles; do **not** copy 22/17/15/14/12 into tokens here |
| WeUI class-only typography (no React roles) | **No** as public API | Minis already chose named components (Telegram-aligned) |
| TDesign `Title` + `Text` + `Paragraph` trio | **Deferred** as rename | Overlaps planned set; Paragraph/ellipsis/copyable/mark are extra — Open for later, not v1 names |
| TDesign `level` as HTML tag names (`h1`…`h6`) | Interesting / **Open** | Cleaner semantics than Telegram’s level→tag map; conflicts with owner/Telegram `level` = visual emphasis — Stop-and-Ask before changing Title |
| TDesign text `theme` / status colors | **Open** | Useful; Minis already has semantic text tokens (`text-foreground`, `text-muted-foreground`, …) — map carefully later, don’t invent new color props yet |
| Ellipsis / expandable paragraph | **Open** | Same family as Radix truncate / VKUI EllipsisText / WeUI media-box clamp |
| Copy WeChat pt table into Minis | **Not adopted** | Catalog forbids invented/unapproved sizes; guide values are external reference only |

---

## Adopted practices (summary)

Each item is allowed into later Typography specs unless marked Open.

| # | Practice | Source & why for Minis |
| --- | --- | --- |
| A1 | Six named role components + shared `Typography` base | Telegram UI source + owner list — primary Mini App vocabulary |
| A2 | Polymorphic `Component` (semantics ≠ look) | Telegram `Component`; Radix `as`; MUI `component` — required for valid heading outlines |
| A3 | `Title.level` `'1'\|'2'\|'3'` with default tag map `h2/h3/h4` (default level `'2'` → `h3`) | Telegram `Title.tsx` — matches owner “three emphasis levels / default h3” |
| A4 | `Subheadline.level` / `Caption.level` `'1'\|'2'` | Telegram source — owner “size via level” |
| A5 | Default elements: `LargeTitle→h1`, `Headline→h5`, `Subheadline→h6`, `Text→span`, `Caption→span` | Telegram source — owner defaults |
| A6 | Separate prose/markdown typesetting from UI role components | shadcn Typeset / `prose` — keep out of this group until explicitly requested |
| A7 | Prefer rem (or theme tokens) over raw px at implement time; no sizes in this catalog | MUI a11y + M3 web rem guidance; Stop-and-Ask for token values |
| A8 | Implement with Minis `tv` / `defineVariants` / `cn`; React 19 direct `ref`; `data-slot` | Minis `AGENTS.md` + TV docs |
| A9 | Document outline guidance: don’t skip heading levels; override with `Component` when visual size must diverge | MUI + Radix + W3-oriented a11y notes |
| A10 | Prefer system / host fonts; keep a short role ladder | WeChat Mini Program Design Guidelines §5.1 — fits Mini App hosts; no WeChat pt table as tokens |
| A11 | Treat VKUI as typography-only reference; never port Epic/View/Panel/Root | Owner exclusion — iOS-app navigation copied into a web kit is a non-goal for Minis |

---

## Deferred / not adopted (yet)

| Practice | Source | Decision |
| --- | --- | --- |
| Telegram `weight` `'1'\|'2'\|'3'` as public API | Telegram UI / also VKUI | **Open** — consider named weights (Radix) instead; numeric CSS values UNVERIFIED |
| Telegram `caps`, `plain` | Telegram UI | **Open** — useful; not in owner brief; VKUI `caps` / `normalize` / `inline` are related |
| Telegram iOS vs base platform style forks | Telegram UI / DeepWiki secondary | **Open / likely defer** — Minis already maps host theme via Unibridge; platform typography forks need explicit approval |
| Radix `truncate` / `trim` / `wrap` / `highContrast` | Radix Themes | **Open** — corner cases for later specs |
| Radix 9-step `size` as primary API | Radix Themes | **Not adopted** as primary (see A1) |
| M3 role renames / 15+15 scale | M3 | **Not adopted** for public names |
| shadcn “classes only, no components” | shadcn | **Not adopted** for this library |
| Apple point tables as Minis token values | Apple HIG | **Not adopted** — sizes UNVERIFIED for Minis until design refs exist |
| Full Dynamic Type / user font-scale sync in WebView | Apple HIG | **Open** — desire affirmed; mechanism UNVERIFIED |
| VKUI `DisplayTitle` / `Subhead` / `Footnote` / `Paragraph` renames or extra exports | VKUI | **Deferred** — keep Minis Telegram/owner names; extras only if owner asks |
| VKUI Headline `level`, Caption level `'3'`, DisplayTitle 4 levels | VKUI | **Deferred** — expands beyond owner/Telegram axes |
| VKUI density / compact adaptivity for type | VKUI | **Deferred** |
| VKUI Epic / View / Panel / Root (and similar navigation shells) | VKUI | **Not adopted** — explicit exclusion (A11) |
| WeChat / WeUI 22·17·15·14·12 pt (or px) as Minis tokens | WeChat design guide / WeUI CSS | **Not adopted** — reference ladder only; Stop-and-Ask for Minis tokens |
| WeUI class-recipe typography as public API | WeUI / weui-wxss | **Not adopted** — Minis uses named components |
| TDesign `Paragraph` / `copyable` / `mark` / status `theme` on Text | TDesign Mini Program | **Open / deferred** for v1 Typography roles |
| TDesign `Title.level` = `h1`…`h6` as Minis Title API | TDesign | **Open** — attractive semantics; conflicts with Telegram visual `level` — Stop-and-Ask |

---

## Shared base — `Typography`

Contract only. **Not an invitation to implement.**

### Role

Low-level text wrapper that applies shared typographic concerns (weight / capitalization / polymorphic element / optional margin reset) so role components stay thin.

### Key props (planned contract)

| Prop | Intent | Status |
| --- | --- | --- |
| `Component` | Polymorphic element or component type | **Adopt** (A2). Default on base: `'span'` (Telegram). Role components override defaults. |
| `weight` | Shared emphasis axis | **Open** — Telegram `'1'\|'2'\|'3'` (default `'3'`) vs Radix named weights |
| `caps` | Uppercase transform | **Open** (Telegram) |
| `plain` | Margin reset / “unstyled box” | **Open** (Telegram default `true`); `Text`/`Caption` omit in Telegram |
| `className` + native element props | Standard React 19 element props + `ref` | **Adopt** per `AGENTS.md` |
| `children` | Text content | **Adopt** |

### Peculiarities

- Public export of `Typography` itself: **Open** (Telegram exports it; Minis may keep it internal — Stop-and-Ask).
- No visual size on the base — sizes live on role components / tokens.
- Must not invent token names or class strings here.

### Out of scope (base)

- Markdown / rich text rendering
- Link / code / list primitives
- Color palette props until theme tokens for text roles are approved
- Platform-specific iOS/Android font forks unless explicitly specified

### Open questions

1. Public vs internal `Typography`?
2. `weight` enum shape?
3. Adopt `caps` / `plain`?
4. Exact `data-slot` value(s)?
5. Inheritance: do all six re-export the same weight/caps surface?

**Source & why for Minis:** Telegram `TypographyProps` is the closest verified match to the owner brief. Radix/MUI confirm polymorphism belongs on the base. Minis must re-home the idea onto `tv` + theme tokens without copying Telegram CSS variable names.

---

## Components

### `Caption`

#### Role

Small descriptive labels and annotations.

#### Default element

`span` (Telegram verified). Owner brief did not restate the default — catalog uses Telegram verification.

#### Key props

| Prop | Notes | Status |
| --- | --- | --- |
| `level` | Typographic size axis `'1' \| '2'`; default `'1'` | **Adopt** (owner + Telegram) |
| `Component` | Override element | **Adopt** |
| Shared Typography props | See base | Partial / Open per base |

#### Peculiarities

- Built on `Typography`.
- Telegram omits `plain` from the props type — whether Minis mirrors that omit: **Open**.

#### Out of scope

- Form `Label` semantics / `htmlFor` wiring (may use `Component="label"` later — **Open**)
- Visual token sizes

#### Open questions

1. Mapping of `level` to Minis tokens (no sizes until approved).
2. Default `weight` for captions?
3. Relation to muted / subtitle text tokens already in Minis (`text-muted-foreground`, `text-subtitle`) — **UNVERIFIED** coupling.

**Source & why for Minis:** Owner item 1; Telegram `Caption.tsx` + Apple Caption 1/2 hierarchy.

---

### `Headline`

#### Role

Prominent section headings / important titles within a view (below large page titles).

#### Default element

`h5` (owner + Telegram verified).

#### Key props

| Prop | Notes | Status |
| --- | --- | --- |
| `Component` | Customizable element | **Adopt** (owner “customizable”) |
| Shared Typography props | See base | Partial / Open |
| `level` | — | **Not in Telegram Headline**; do not add without approval |

#### Peculiarities

- Single visual style (no `level` in Telegram).
- Semantically a heading; consumers should keep document outline sensible via `Component` when needed (A9).

#### Out of scope

- Multi-level size API (use `Title` / `LargeTitle` instead)

#### Open questions

1. Default `weight`?
2. When to choose `Headline` vs `Title` level `'3'` — needs design refs (**Stop-and-Ask**).

**Source & why for Minis:** Owner item 2; Telegram `Headline.tsx`; Apple Headline text style (weight emphasis at body-adjacent size — sizes not copied).

---

### `LargeTitle`

#### Role

Major headings / primary screen titles.

#### Default element

`h1` (owner + Telegram verified).

#### Key props

| Prop | Notes | Status |
| --- | --- | --- |
| `Component` | Override when another `h1` already exists | **Adopt** |
| Shared Typography props | See base | Partial / Open |
| `level` | — | **Not adopted** (Telegram has none) |

#### Peculiarities

- Strongest title in the set; prefer one primary `LargeTitle` / `h1` per view unless `Component` remaps.
- Apple Large Title is a Dynamic Type style — naming alignment only; sizes **not** copied.

#### Out of scope

- Navigation large-title collapse behaviors (iOS nav bar) — not requested

#### Open questions

1. Interaction with app chrome / `MinisProvider` header surfaces — **UNVERIFIED**.
2. Default `weight`?

**Source & why for Minis:** Owner item 3; Telegram `LargeTitle.tsx`; Apple Large Title naming.

---

### `Subheadline`

#### Role

Secondary heading / subheading under a title or section.

#### Default element

`h6` (owner + Telegram verified).

#### Key props

| Prop | Notes | Status |
| --- | --- | --- |
| `level` | Size `'1' \| '2'`; default `'1'` | **Adopt** |
| `Component` | Override element | **Adopt** (owner) |
| Shared Typography props | See base | Partial / Open |

#### Peculiarities

- `level` changes **size**, not the default tag (unlike `Title`, which maps level → `h2`/`h3`/`h4` unless `Component` is set).
- Apple name is **Subhead**; Minis / Telegram use `Subheadline` — keep laconic Telegram/owner spelling.

#### Out of scope

- Body copy (use `Text`)

#### Open questions

1. Token mapping for levels.
2. Whether level `'2'` should ever change default semantics — Telegram does not.

**Source & why for Minis:** Owner item 4; Telegram `Subheadline.tsx`; Apple Subhead role.

---

### `Text`

#### Role

General-purpose text: paragraphs, labels, and other non-heading copy.

#### Default element

`span` (Telegram verified). Owner brief did not specify — **verified via Telegram**, still confirm for Minis if paragraph-default (`p`) is preferred (**Open**).

#### Key props

| Prop | Notes | Status |
| --- | --- | --- |
| `Component` | e.g. `p`, `label`, `div` | **Adopt** |
| Shared Typography props | Extends Typography; Telegram omits `plain` | **Open** mirror |
| `level` | — | **Not in Telegram Text**; do not add without approval |

#### Peculiarities

- Extends / wraps `Typography`.
- Radix recommends `as="p"` when you need a paragraph — same idea via `Component`.

#### Out of scope

- Long-form markdown typeset (A6)
- Inline `code` / `kbd` / links as separate components

#### Open questions

1. Default element `span` vs `p` for Minis?
2. Body size token vs Caption — needs visual refs.
3. Muted / secondary tone prop — **Open** (Radix `color` / shadcn muted classes exist elsewhere; not in owner list).

**Source & why for Minis:** Owner item 5; Telegram `Text.tsx`; Radix `Text` as foundational body primitive (API shape partially deferred).

---

### `Title`

#### Role

Page / section heading with three emphasis levels.

#### Default element

Effective default `h3` via `level = '2'` (owner + Telegram verified). Explicit `Component` wins.

#### Key props

| Prop | Notes | Status |
| --- | --- | --- |
| `level` | `'1' \| '2' \| '3'` — emphasis **and** default tag map | **Adopt** |
| Default tag map | `'1'→h2`, `'2'→h3`, `'3'→h4'` | **Adopt** from Telegram unless design overrides |
| `Component` | Full override of element | **Adopt** (owner) |
| Shared Typography props | See base | Partial / Open |

#### Peculiarities

- Unlike `Subheadline` / `Caption`, `level` also selects the default semantic tag (Telegram).
- Apple Title 1/2/3 is the closest native analogue; do not copy point sizes.

#### Out of scope

- Replacing `LargeTitle` / `Headline` — keep roles distinct until design says otherwise

#### Open questions

1. Confirm tag map `h2/h3/h4` for Minis (Telegram) vs always `h3` + visual-only level (Radix-style) — **Stop-and-Ask** if product wants outline control decoupled from level.
2. Token mapping per level — no sizes here.

**Source & why for Minis:** Owner item 6; Telegram `Title.tsx` (including tag map); Apple Title 1–3; MUI/Radix reinforce allowing `Component` when outline must diverge from visual level.

---

## Corner cases (catalog-level)

Documented for future specs; not implementation recipes.

| Case | Guidance | Source |
| --- | --- | --- |
| Two visual “page titles” on one screen | Remap extras with `Component` (e.g. `LargeTitle Component="h2"`) | Radix `as`, MUI `component`, A9 |
| Visual title that must not be a heading | `Component="div"` / `span` | Same; VKUI titles default to `span` — Minis prefers semantic defaults from Telegram/owner where specified |
| Heading outline vs visual size conflict | Prefer changing `Component`, not inventing a second size API | Radix Heading docs; TDesign `level` as tag names is an alternative **Open** model |
| Truncation in dense cells | Prefer avoiding truncation at large text sizes; optional truncate / clamp later | Apple HIG; Radix `truncate`; VKUI `EllipsisText`; WeUI media-box ellipsis; TDesign `ellipsis` — all **Open** for Minis API |
| Markdown / CMS HTML | Out of this group — typeset/prose path | shadcn Typeset / Typography docs |
| User font scaling | Desire to respect readability; WebView mechanism **UNVERIFIED** | Apple HIG |
| Weight on small caption text | Avoid illegible light weights | Apple HIG legibility notes |
| System font vs custom brand font | Default to host/system stack for Mini Apps | WeChat design guide §5.1 (A10) |
| Body vs “set” text margins | Single `Text` + `Component="p"` unless owner adds `Paragraph` | VKUI `Text`/`Paragraph` split; TDesign `t-paragraph` — deferred |
| Caps on footnotes / captions | Optional `caps` later; not required for v1 | Telegram + VKUI `Caption`/`Footnote` |
| Cross-host Mini App parity (Telegram vs WeChat sizes) | Do not force one host’s pt table onto another; map roles, not pixels | WeChat ladder vs Apple/Telegram tokens — sizes **Open** |

---

## Out of scope (Typography group, this revision)

- Any code under `packages/minis/src/components/ui/` until an approved Typography component spec
- Invented design tokens, px/rem tables, or SF Pro / Roboto / PingFang embedding
- Non-typography UI (buttons, cells, inputs, navigation chrome) — other groups get their own files under `docs/components/`
- **VKUI navigation / structure:** Epic, View, Panel, Root, and similar iOS-copied web navigation shells (explicit exclusion)

---

## Global open questions (block implementation)

Answer before the first Typography component spec leaves the Approval Gate:

1. Visual reference (Figma / screenshots / Telegram theme pairing) for each role + level?
2. Public `weight` / `caps` / `plain` — adopt Telegram literals, VKUI `normalize`/`inline`/`align`, or named weights?
3. Is `Typography` a public export?
4. Default element for `Text`: `span` or `p`?
5. `Title.level` coupled to heading tags (Telegram), visual-only (Radix/VKUI), or tag-named levels (TDesign `h1`…`h6`)?
6. Any Minis text color / tone prop in v1? (TDesign `theme` vs existing Minis text tokens)
7. Dynamic Type / root font-size strategy for Mini App hosts?
8. Need separate `Paragraph` / `Footnote` / ellipsis helpers, or keep the six-role set only?

---

## How to extend this group

1. Owner adds or renames Typography members → update **Planned members** and the matching component section.
2. For each component: role, default element, key props, peculiarities, out of scope, open questions, **Source & why**.
3. Mark unknowns **Open** / **UNVERIFIED** — never invent sizes or tokens.
4. When a component ships: note the PR / export path here and update `docs/llms.txt` in the same implementation task.
5. New non-typography groups belong in a new file + the index in [`README.md`](./README.md), not in this document.
