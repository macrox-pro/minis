# Typography — Component Analytics

Group-level **analytics** for Typography candidates in `@macrox-pro/minis`. Feeds owner decisions and later specs; it does **not** freeze the public API by itself. Index and posture: [`docs/components/README.md`](./README.md).

| Field                                          | Value                                                                                                                                                |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Group                                          | Typography                                                                                                                                           |
| Status                                         | Owner decisions closed (2026-12-19). Shipped: LargeTitle, Title, Headline, Subheadline, Text, Caption (https://github.com/macrox-pro/minis/pull/16). |
| Spec template (after decisions)                | `docs/plans/component-spec-template.md`                                                                                                              |
| Implementation path (only after approved spec) | `packages/minis/src/components/ui/` (one file per component)                                                                                         |
| Last research                                  | 2026-12-16 (Telegram UI, Apple HIG, shadcn, Radix, M3/MUI, VKUI typography-only, WeChat / WeUI / TDesign, Tailwind Variants)                         |

**Hard rules (from `AGENTS.md`):** no invented components, tokens, or visual sizes; Stop-and-Ask when visual refs / variant values / platform UX are missing; laconic public names. Cross-group posture: [`README.md`](./README.md).

**Reading guide:** sections labeled **Verified** describe other libraries. Sections labeled **Recommend / Deferred** are analyst proposals for Minis — change them after the owner decides.

---

## Candidate members (owner-named starting set)

| Export        | Role under discussion (short)                          |
| ------------- | ------------------------------------------------------ |
| `Typography`  | Shared base (props/role); may stay internal            |
| `LargeTitle`  | Major page / screen title                              |
| `Title`       | Page / section heading with three emphasis levels      |
| `Headline`    | Prominent section heading                              |
| `Subheadline` | Secondary heading; size via `level`                    |
| `Text`        | General-purpose body / paragraph / label text          |
| `Caption`     | Small descriptive label / annotation; size via `level` |

**Naming note:** These nouns match the owner’s starting list and Telegram UI, and align with Apple HIG text-style vocabulary. That alignment is a **recommendation**, not a lock — M3/VKUI renames stay available if the owner prefers them later.

---

## Research notes (verified)

Research informs **decisions and future specs** only. **No px/rem/token values are chosen for Minis here.** Anything not confirmed from primary docs or source is marked **UNVERIFIED** / **Open**.

### 1. Telegram UI (`@telegram-apps/telegram-ui`)

**Sources:** GitHub source files (fetched 2026-12-16):

- `src/components/Typography/Typography.tsx`
- `LargeTitle.tsx`, `Title.tsx`, `Headline.tsx`, `Subheadline.tsx`, `Text.tsx`, `Caption.tsx`
- `Typography.module.css`, `Title.module.css`

**Verified API shape:**

| Piece         | Verified                                                                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Shared base   | `Typography` with `weight?: '1' \| '2' \| '3'` (default `'3'`), `caps?: boolean`, `Component?: ElementType` (default `'span'`), `plain?: boolean` (default `true`) |
| `LargeTitle`  | Defaults `Component` to `'h1'`; no `level`                                                                                                                         |
| `Title`       | `level?: '1' \| '2' \| '3'` (default `'2'`); maps tags `1→h2`, `2→h3`, `3→h4`; `Component` overrides                                                               |
| `Headline`    | Defaults `Component` to `'h5'`; no `level`                                                                                                                         |
| `Subheadline` | `level?: '1' \| '2'` (default `'1'`); defaults `Component` to `'h6'`                                                                                               |
| `Text`        | Omits `plain` from props type; defaults `Component` to `'span'`                                                                                                    |
| `Caption`     | Omits `plain`; `level?: '1' \| '2'` (default `'1'`); defaults `Component` to `'span'`                                                                              |
| Sizing        | CSS variables only (e.g. `--tgui--title1--font_size`); **no numeric sizes copied into this catalog**                                                               |
| Weights       | CSS maps to `--tgui--font_weight--accent{1,2,3}`; **numeric CSS weight values UNVERIFIED** here                                                                    |

**Source & why for Minis:** Owner’s planned set is this exact six-component + base shape. Minis should treat Telegram UI as the **primary contract reference** for names, defaults, and `level` axes — then adapt implementation to Minis invariants (React 19 direct `ref`, `tv`/`cn`, tokens via Minis theme — not Telegram CSS modules / `forwardRef`).

### 2. Apple HIG — Dynamic Type / SF text styles

**Source:** [Apple Human Interface Guidelines — Typography](https://developer.apple.com/design/human-interface-guidelines/typography) (fetched 2026-12-16).

**Verified:**

- System **text styles** form a hierarchy: Large Title, Title 1 / 2 / 3, Headline, Body, Callout, Subhead, Footnote, Caption 1 / 2 (tables under iOS/iPadOS Dynamic Type sizes).
- Text styles combine weight, size, and leading; they scale with Dynamic Type / accessibility sizes.
- Guidance: maintain relative hierarchy when text size changes; keep truncation minimal at large sizes; prefer readable weights over ultralight/thin for small text.

**Source & why for Minis:** Mini Apps often mirror iOS hierarchy. Naming alignment (Large Title → `LargeTitle`, Title levels → `Title` + `level`, Headline, Subheadline ≈ Subhead, Caption levels) is a strong fit. Recommend keeping **hierarchy + a11y intent**; do **not** copy Apple point sizes into Minis tokens without an approved visual spec. Full Dynamic Type wiring is **Open** (host/WebView constraints UNVERIFIED).

### 3. shadcn/ui typography

**Sources:**

- [shadcn/ui Typography (v3 docs)](https://v3.shadcn.com/docs/components/typography) — class recipes on native `h1`–`h4`, `p`, lead/large/small/muted; **no installable Typography component**.
- [ui.shadcn.com Typeset](https://ui.shadcn.com/docs/components/typography) — container CSS for rendered markdown (`typeset`), separate from UI role components.
- [shadcn-ui/ui#315](https://github.com/shadcn-ui/ui/issues/315) — maintainers: typography-as-component is a poor fit for a copy-paste kit.

**Source & why for Minis:**

| Practice                                | Lean?                              | Argument (take / don’t take)                                                               |
| --------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------ |
| Laconic semantic HTML + utility classes | Partially                          | Implementation may use Tailwind classes via `tv`; public API stays named components        |
| No Typography _components_              | **No**                             | Minis is a published UI kit with an explicit planned set; shadcn’s non-goal does not apply |
| Separate prose / markdown typeset       | Later / out of Typography UI group | Do not conflate `Text`/`Title` with article `prose`/`typeset`                              |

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

| Practice                                     | Lean?                  | Argument (take / don’t take)                                                                                                                    |
| -------------------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Semantic element independent of visual style | **Yes**                | Same problem Telegram solves with `Component` (+ `level` tag map on `Title`). Critical for a11y outlines in Mini Apps                           |
| Polymorphic prop                             | **Yes** as `Component` | Matches owner list + Telegram; Radix’s `as` is equivalent — prefer one name (`Component`) for consistency with the planned Telegram-aligned API |
| Primary API = numeric `size` 1–9             | **No** (as primary)    | Conflicts with named roles (`LargeTitle`…) already chosen; a raw size scale would duplicate the hierarchy                                       |
| `truncate` / `trim` / `wrap`                 | **Open**               | Useful corner cases; not in owner list — Stop-and-Ask before adding to the public contract                                                      |
| Named weight tokens (`light`…`bold`)         | **Open**               | Clearer than Telegram’s `'1'\|'2'\|'3'`; decide at spec time                                                                                    |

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

| Practice                                  | Lean?                       | Argument (take / don’t take)                                                             |
| ----------------------------------------- | --------------------------- | ---------------------------------------------------------------------------------------- |
| Visual variant ≠ semantic element         | **Yes**                     | Reinforces `Component` / level-tag mapping                                               |
| Don’t skip heading levels in the document | **Yes** (guidance)          | Specs and stories should demonstrate outline-safe usage                                  |
| rem-based sizing when tokens exist        | **Yes** (when implementing) | Matches MUI a11y guidance; concrete rem values **Open** until visual tokens are approved |
| Single mega-`Typography` + `variant` enum | **No**                      | Owner + Telegram prefer discrete named exports; clearer tree-shaking and docs            |
| Rename to M3 `display` / `label`          | **No**                      | Breaks Telegram/Apple naming alignment for Mini Apps                                     |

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

| Export         | Role (from source JSDoc / docs)                | Levels                    | Default `Component` |
| -------------- | ---------------------------------------------- | ------------------------- | ------------------- |
| `Typography`   | Shared base                                    | —                         | `span`              |
| `DisplayTitle` | Large / display headings (covers, intro)       | `'1'…'4'` (default `'1'`) | `span`              |
| `Title`        | Page / major section titles                    | `'1'…'3'` (default `'1'`) | `span`              |
| `Headline`     | Subtitles / accent section text                | `'1'…'2'` (default `'1'`) | `span`              |
| `Text`         | Primary set text                               | —                         | `span`              |
| `Paragraph`    | Main body text (`normalize` default **false**) | —                         | `span`              |
| `Subhead`      | Level-2 subtitle style                         | —                         | `span`              |
| `Footnote`     | Primary captions / footnotes; optional `caps`  | —                         | `span`              |
| `Caption`      | Small labels; levels + optional `caps`         | `'1'…'3'` (default `'1'`) | `span`              |
| `EllipsisText` | Truncation helper (`maxWidth`, `maxLines`)     | —                         | `span`              |

**Shared base props (verified in `Typography.tsx`):** `Component`, `weight?: '1'\|'2'\|'3'`, `useAccentWeight?`, `normalize?` (margin reset), `inline?`, `align?: 'start'\|'center'\|'end'`, plus `render` / root-ref helpers on the VKUI root primitive.

**Docs note (v7.7.1 overview):** `level` is a visual hierarchy akin to heading ranks (larger → smaller); `weight` `'3'` is regular and `'1'` is heaviest (token family `--vkui--font_weight_base[1,2,3]`). Token **numeric** font sizes remain theme-specific — **not copied** into Minis.

**Name mapping vs Minis planned set (informative only):**

| Minis (planned) | Closest VKUI                  | Notes                                                                              |
| --------------- | ----------------------------- | ---------------------------------------------------------------------------------- |
| `LargeTitle`    | `DisplayTitle`                | VKUI uses Display* naming + 4 levels; Minis keeps Telegram/Apple `LargeTitle`      |
| `Title`         | `Title`                       | Both have 3 levels; VKUI default level `'1'`, Telegram/Minis-planned default `'2'` |
| `Headline`      | `Headline`                    | VKUI adds `level` 1–2; Telegram/Minis-planned Headline has **no** level            |
| `Subheadline`   | `Subhead`                     | Spelling differs (`Subheadline` vs `Subhead`)                                      |
| `Text`          | `Text` + separate `Paragraph` | VKUI splits set text vs paragraph margins                                          |
| `Caption`       | `Caption` (+ `Footnote`)      | VKUI Caption has **3** levels; Telegram/Minis-planned has **2**; Footnote is extra |

**Source & why for Minis (Typography only):**

| Practice                                       | Lean?                          | Argument (take / don’t take)                                                                                                                                                    |
| ---------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Named role components + shared `Typography`    | Aligns with R1 (pending owner) | Reinforces Telegram-aligned structure; do not rename Minis set to VKUI’s `DisplayTitle` / `Subhead` / `Footnote` without owner ask                                              |
| Polymorphic `Component` (default often `span`) | Aligns with R2 (pending owner) | Same pattern; prefer Telegram **semantic defaults** (`h1`/`h5`/…) where the owner listed them — VKUI’s span-default for titles is weaker for outlines unless `Component` is set |
| `level` on Title / Caption / Headline          | Partial                        | Keep Title 3 + Caption/Subheadline 2 per owner/Telegram; **do not** add Headline levels or Caption level `'3'` / DisplayTitle 4 without approval                                |
| `normalize` / `inline` / `align`               | **Open**                       | Useful layout controls; overlaps Telegram `plain`; Stop-and-Ask                                                                                                                 |
| `weight` + `useAccentWeight`                   | **Open**                       | Same numeric weight idea as Telegram; accent-weight split is VKUI-specific — defer                                                                                              |
| Separate `Paragraph` vs `Text`                 | **Deferred**                   | Owner list has single `Text`; paragraph margins can be `Component="p"` + spacing utilities later                                                                                |
| `Footnote` as distinct export                  | **Deferred**                   | Overlaps Caption; Apple/WeChat also have footnote-sized copy — only add if owner names it                                                                                       |
| `EllipsisText` / multi-line clamp              | **Open**                       | Useful corner case; keep out of v1 Typography roles unless requested                                                                                                            |
| Density / compact adaptivity hooks             | **Deferred**                   | VKUI `useAdaptivity` density forks — Minis host theme path differs; needs explicit design                                                                                       |
| Epic / View / Panel / Root navigation          | **Not adopted**                | Explicit owner exclusion (see above)                                                                                                                                            |

### 8. WeChat Mini Program — design guide, WeUI, TDesign

**Sources (verified 2026-12-16):**

1. **Official WeChat Mini Program Design Guidelines** — [EN](https://developers.weixin.qq.com/miniprogram/design/?lang=en) / [ZH](https://developers.weixin.qq.com/miniprogram/design/) (last edited 2026-04-20). Section **V. Visual Standards → 5.1 Fonts**: use the **device system font**; common sizes **22, 17, 15, 14, 12 (pts)** with scenario table in the guide UI (scenario→style mapping images; exact style names in the live page are image-based — textual role labels below marked carefully).
2. **WeUI** — official WeChat Design Team UI for WeChat web / Mini Programs: [Tencent/weui](https://github.com/Tencent/weui), preview [weui.io](https://weui.io); Mini Program style port [Tencent/weui-wxss](https://github.com/Tencent/weui-wxss) (`dist/style/weui.wxss` inspected). Companion component lib: [wechat-miniprogram/weui-miniprogram](https://github.com/wechat-miniprogram/weui-miniprogram) (docs state WeUI-based Mini Program components; **no dedicated Typography React API** verified — styles are CSS class recipes).
3. **TDesign Mini Program Typography** — Tencent design system for WeChat Mini Program: [Typography docs](https://tdesign.tencent.com/miniprogram/components/typography) (`t-title`, `t-text`, `t-paragraph`; since 1.15.0). Cross-check design fonts overview: [TDesign Fonts](https://tdesign.tencent.com/design/fonts-en).

#### Verified WeChat design-guide practices (typography)

| Practice                                       | Verified                                | Notes                                                                                                                                                                                                                                                   |
| ---------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Match **system fonts** of the device           | Yes — official design guide §5.1        | Do not invent a brand typeface for Minis without approval                                                                                                                                                                                               |
| Compact size ladder: 22 / 17 / 15 / 14 / 12 pt | Yes — guide lists these as common sizes | **Do not adopt numeric values as Minis tokens** without design refs; cite only as external scale                                                                                                                                                        |
| Scenario-specific type roles                   | Partially                               | Guide shows a scenario table (images). Secondary PDF dumps name styles like Headline / Title / Body / Desc / Footnote — treat named WCTextStyle* labels from non-official mirrors as **UNVERIFIED** unless re-confirmed from the live WeChat doc assets |

#### Verified WeUI CSS patterns (class recipes, not components)

From `weui-wxss` / `weui.wxss` (implementation evidence — sizes are WeUI’s, **not** Minis tokens):

| Class / context                                              | Verified CSS (qualitative)                                                              |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `page`                                                       | `font-family: system-ui, -apple-system, Helvetica Neue, sans-serif`; `line-height: 1.6` |
| `.weui-msg__title`, `.weui-form__title`, `.weui-article__h1` | ~22px, weight 500                                                                       |
| `.weui-article__h2`                                          | ~20px, weight 500                                                                       |
| Body / cell / dialog / media title                           | often ~17px                                                                             |
| `.weui-panel__hd` / some panel headers                       | ~15px                                                                                   |
| Secondary / tips / media desc                                | ~14px                                                                                   |
| Extra tips / cell desc / footer text                         | ~12px                                                                                   |
| Truncation                                                   | `.weui-media-box__title` / `__desc` use ellipsis / line-clamp patterns                  |

WeUI is **style-oriented** (classes on native structure), closer to shadcn class recipes than to Telegram/VKUI named React typography exports.

#### Verified TDesign Mini Program Typography API

| Component                 | Role                     | Key props (docs)                                                                                                                                                       |
| ------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `t-title` / Title         | Heading                  | `level`: `h1`…`h6` (default `h1`); `ellipsis`; `content`                                                                                                               |
| `t-text` / Text           | Inline / rich text flags | `strong`, `italic`, `underline`, `delete`, `code`, `mark`, `keyboard`, `disabled`, `theme` (`primary`/`secondary`/`success`/`warning`/`error`), `ellipsis`, `copyable` |
| `t-paragraph` / Paragraph | Block body               | `ellipsis` (incl. expandable / row clamp)                                                                                                                              |

**Source & why for Minis:**

| Practice                                                             | Lean?                  | Argument (take / don’t take)                                                                                                                           |
| -------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Prefer **system / host** fonts over shipping a WeChat/PingFang stack | **Yes** (guidance)     | Official WeChat guide + Mini App hosts already control fonts; Minis should theme via host/Unibridge, not embed WeChat fonts                            |
| Keep a **small** role ladder (few steps, clear hierarchy)            | **Yes** (guidance)     | Aligns with owner’s six roles; do **not** copy 22/17/15/14/12 into tokens here                                                                         |
| WeUI class-only typography (no React roles)                          | **No** as public API   | Minis already chose named components (Telegram-aligned)                                                                                                |
| TDesign `Title` + `Text` + `Paragraph` trio                          | **Deferred** as rename | Overlaps planned set; Paragraph/ellipsis/copyable/mark are extra — Open for later, not v1 names                                                        |
| TDesign `level` as HTML tag names (`h1`…`h6`)                        | Interesting / **Open** | Cleaner semantics than Telegram’s level→tag map; conflicts with owner/Telegram `level` = visual emphasis — Stop-and-Ask before changing Title          |
| TDesign text `theme` / status colors                                 | **Open**               | Useful; Minis already has semantic text tokens (`text-foreground`, `text-muted-foreground`, …) — map carefully later, don’t invent new color props yet |
| Ellipsis / expandable paragraph                                      | **Open**               | Same family as Radix truncate / VKUI EllipsisText / WeUI media-box clamp                                                                               |
| Copy WeChat pt table into Minis                                      | **Not adopted**        | Catalog forbids invented/unapproved sizes; guide values are external reference only                                                                    |

---

## Decision matrix (for owner review)

Analyst proposals only — **not final** until the owner confirms (then record the decision here and open a spec). Format: what we lean toward, **why it is good for Minis**, citations, and **what we deliberately do not take**.

### R1 — Named role components + shared `Typography` base

|                          |                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Lean toward**          | Discrete exports (`LargeTitle`, `Title`, `Headline`, `Subheadline`, `Text`, `Caption`) over a shared base                                                                                                                                                                                                                                                                            |
| **Take because**         | Matches the owner starting list; same nouns as Telegram Mini App UI (familiar to Mini App authors); clearer docs/tree-shaking than one mega-`variant` component                                                                                                                                                                                                                      |
| **Sources**              | Owner list; [TelegramUI Typography sources](https://github.com/Telegram-Mini-Apps/TelegramUI/tree/master/src/components/Typography); Apple text-style names in [HIG Typography](https://developer.apple.com/design/human-interface-guidelines/typography)                                                                                                                            |
| **Do not take**          | MUI single `<Typography variant>` as the only public API ([MUI Typography](https://mui.com/material-ui/react-typography/)); M3 rename to display/headline/title/body/label ([M3 applying type](https://m3.material.io/styles/typography/applying-type)); VKUI renames (`DisplayTitle`, `Subhead`, `Footnote`) without an owner ask ([VKUI Title](https://vkui.io/components/title/)) |
| **Reject those because** | Renames break Telegram/Apple vocabulary the owner already chose; a single `variant` enum fights laconic named exports in `AGENTS.md`                                                                                                                                                                                                                                                 |

### R2 — Polymorphic `Component` (look ≠ DOM)

|                          |                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Lean toward**          | One prop name `Component` to choose the rendered element without changing visual style                                                                                                                                                                                                                                                                                                                   |
| **Take because**         | Mini App screens often need “looks like a title, must not be a second `h1`”; industry consensus separates semantics from appearance                                                                                                                                                                                                                                                                      |
| **Sources**              | Telegram `Component` (e.g. [Title.tsx](https://github.com/Telegram-Mini-Apps/TelegramUI/blob/master/src/components/Typography/Title/Title.tsx)); Radix `as` on [Text](https://www.radix-ui.com/themes/docs/components/text) / [Heading](https://www.radix-ui.com/themes/docs/components/heading); MUI `component` / `variantMapping` ([React Typography](https://mui.com/material-ui/react-typography/)) |
| **Do not take**          | Hard-wiring visual size to a fixed tag with no override; Radix prop name `as` as the Minis public name                                                                                                                                                                                                                                                                                                   |
| **Reject those because** | No-override designs force invalid outlines; renaming to `as` when Telegram/owner already say `Component` adds churn for no gain                                                                                                                                                                                                                                                                          |

### R3 — `Title.level` `'1'\|'2'\|'3'` with default tags `h2/h3/h4` (default level `'2'` → `h3`)

|                         |                                                                                                                                                                                                                                                 |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Lean toward**         | Three emphasis levels; default level `'2'` → `h3`; optional `Component` override                                                                                                                                                                |
| **Take because**        | Owner asked for three levels and default `h3`; Telegram already maps level→tag this way — low surprise for Mini App authors                                                                                                                     |
| **Sources**             | Owner brief; [TelegramUI Title.tsx](https://github.com/Telegram-Mini-Apps/TelegramUI/blob/master/src/components/Typography/Title/Title.tsx); Apple Title 1–3 in [HIG](https://developer.apple.com/design/human-interface-guidelines/typography) |
| **Do not take (yet)**   | TDesign `level="h1"…h6"` as the Minis Title API ([TDesign Typography](https://tdesign.tencent.com/miniprogram/components/typography)); Radix-style “visual size only, tag always separate” as the _only_ model                                  |
| **Defer those because** | Tag-named levels are cleaner for a11y teaching, but they collide with owner/Telegram “level = emphasis”; switching needs an explicit owner decision (Open)                                                                                      |

### R4 — `Subheadline.level` / `Caption.level` `'1'\|'2'`

|                         |                                                                                                                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Lean toward**         | Two size steps on Subheadline and Caption; level does **not** remapping heading tags (unlike Title)                                                                                       |
| **Take because**        | Owner asked for size via `level`; Telegram implements exactly two levels; Apple has Caption 1/2 and Subhead                                                                               |
| **Sources**             | Owner brief; Telegram `Subheadline.tsx` / `Caption.tsx`; [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/typography)                                            |
| **Do not take (yet)**   | VKUI Caption level `'3'`; VKUI Headline levels; DisplayTitle four levels ([VKUI Caption](https://vkui.io/components/caption/), [DisplayTitle](https://vkui.io/components/display-title/)) |
| **Defer those because** | Extra axes expand beyond the owner’s starting set and invent visual ranks without Minis design refs                                                                                       |

### R5 — Semantic defaults: `LargeTitle→h1`, `Headline→h5`, `Subheadline→h6`, `Text→span`, `Caption→span`

|                                 |                                                                                                                                        |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Lean toward**                 | Those defaults (with `Component` escape hatch)                                                                                         |
| **Take because**                | Owner stated several of them; Telegram source matches; headings get real outline value out of the box                                  |
| **Sources**                     | Owner brief; Telegram `LargeTitle` / `Headline` / `Subheadline` / `Text` / `Caption` sources                                           |
| **Do not take**                 | VKUI’s default `span` for Title/DisplayTitle/Headline as Minis defaults ([VKUI Title](https://vkui.io/components/title/))              |
| **Reject that default because** | Span-default titles push every a11y-correct outline onto the consumer; fine as an escape hatch, poor as the default for a Mini App kit |

### R6 — UI roles ≠ markdown / prose typeset

|                         |                                                                                                                                                                                                                |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Lean toward**         | Keep `Text`/`Title`/… as UI role components; handle CMS/Markdown elsewhere later                                                                                                                               |
| **Take because**        | Different problem (hand-authored UI vs bulk HTML); mixing them bloated shadcn discussions and Typeset exists as a separate track                                                                               |
| **Sources**             | [shadcn Typography (v3)](https://v3.shadcn.com/docs/components/typography); [shadcn Typeset](https://ui.shadcn.com/docs/components/typography); [shadcn-ui/ui#315](https://github.com/shadcn-ui/ui/issues/315) |
| **Do not take**         | shadcn’s “no Typography components, classes only” as Minis policy                                                                                                                                              |
| **Reject that because** | shadcn is a copy-paste kit; Minis is a published UI package with an explicit named set                                                                                                                         |

### R7 — Prefer rem / theme tokens at implement time; no sizes in this analytics doc

|                                    |                                                                                                                                                              |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Lean toward**                    | Relative units / Minis theme tokens when building; leave concrete sizes out of this file                                                                     |
| **Take because**                   | Browser zoom / user font settings; catalog must not invent tokens (`AGENTS.md`)                                                                              |
| **Sources**                        | [MUI Typography a11y notes](https://mui.com/material-ui/react-typography/); [M3 font size units](https://m3.material.io/styles/typography/type-scale-tokens) |
| **Do not take**                    | Apple pt tables, WeChat 22/17/15/14/12 pt, WeUI px rules, Radix 9-step px table as Minis tokens                                                              |
| **Reject those as tokens because** | They are other products’ scales; copying them without Minis visual refs violates Stop-and-Ask and host parity                                                |

**Owner decision (2026-12-19):** Typography tokens live in `packages/minis/src/styles/tokens.css` as `--minis-font-size-<role>` and `--minis-line-height-<role>` (rem), plus weight steps `--minis-font-weight-1`, `-2`, `-3` (700, 600, 400; default 3). Sizes and line heights follow Telegram UI, approved by the owner. This file still holds no values.

### R8 — Implementation path: `tv` / `cn` / React 19 `ref` / `data-slot` (when building)

|                          |                                                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| **Lean toward**          | Minis existing styling stack if/when Typography is implemented                                                            |
| **Take because**         | Hard architecture invariant — not a Typography product choice                                                             |
| **Sources**              | `AGENTS.md`; `packages/minis/src/lib/cn.ts`; [Tailwind Variants + v4](https://www.tailwind-variants.org/docs/tailwind-v4) |
| **Do not take**          | Telegram `forwardRef` + CSS modules; WeUI wxss class recipes as the public API                                            |
| **Reject those because** | They fight the Minis layer DAG and packaging rules already decided in ADRs                                                |

### R9 — Outline hygiene: don’t skip heading levels; remap with `Component`

|                         |                                                                                                       |
| ----------------------- | ----------------------------------------------------------------------------------------------------- |
| **Lean toward**         | Specs/stories teach valid outlines; visual size can diverge via `Component`                           |
| **Take because**        | Accessibility and SEO; same guidance as MUI/Radix                                                     |
| **Sources**             | [MUI React Typography — a11y](https://mui.com/material-ui/react-typography/); Radix Heading `as` docs |
| **Do not take**         | “Always emit `h1`–`h6` from visual rank with no override”                                             |
| **Reject that because** | Visual Large Title on a nested screen would create multiple `h1`s                                     |

### R10 — System / host fonts; short role ladder

|                          |                                                                                                                                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Lean toward**          | Host/system fonts; few named roles instead of a huge scale                                                                                                                                        |
| **Take because**         | Official WeChat Mini Program guidance; Mini App hosts already own typefaces; owner’s six roles stay learnable                                                                                     |
| **Sources**              | [WeChat Mini Program Design Guidelines §5.1](https://developers.weixin.qq.com/miniprogram/design/?lang=en); WeUI `font-family: system-ui, …` in [weui-wxss](https://github.com/Tencent/weui-wxss) |
| **Do not take**          | Shipping PingFang / SF Pro / Roboto as Minis package fonts; copying WeChat’s pt ladder into tokens                                                                                                |
| **Reject those because** | Font embedding and host clash; pt ladder is reference analytics only until Minis design refs exist                                                                                                |

### R11 — VKUI typography yes; VKUI navigation no

|                          |                                                                                                                                        |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Lean toward**          | Cite VKUI text components only                                                                                                         |
| **Take because**         | Useful comparator for `level` / `weight` / truncation; owner explicitly forbids their navigation shells                                |
| **Sources**              | [VKCOM/VKUI Typography](https://github.com/VKCOM/VKUI/tree/master/packages/vkui/src/components/Typography); owner direction 2026-12-16 |
| **Do not take**          | Epic / View / Panel / Root (and similar iOS-copied web navigation)                                                                     |
| **Reject those because** | Owner: they poorly copy native iOS app navigation into a web kit; Minis already owns navigation via adapters / Split plans             |

---

## Owner decisions (2026-12-19)

| Q   | Decision                                                                                                                                                                                                                                                                                                                                                                                       |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Q1  | Six exports: `LargeTitle`, `Title`, `Headline`, `Subheadline`, `Text`, `Caption`.                                                                                                                                                                                                                                                                                                              |
| Q2  | No `Typography` base component, public or internal.                                                                                                                                                                                                                                                                                                                                            |
| Q3  | Element prop is `Component?: ElementType`.                                                                                                                                                                                                                                                                                                                                                     |
| Q4  | Telegram levels: `LargeTitle` h1; `Title` `'1' \| '2' \| '3'`, default `'2'`, tags h2 / h3 / h4; `Headline` h5; `Subheadline` `'1' \| '2'`, default `'1'`, always h6; `Caption` `'1' \| '2'`, default `'1'`, always span.                                                                                                                                                                      |
| Q5  | `Text` default element `span`.                                                                                                                                                                                                                                                                                                                                                                 |
| Q6  | Typography tokens shipped first (PR 14). Components use `cn`-safe arbitrary-value classes, never custom `text-<name>` keys.                                                                                                                                                                                                                                                                    |
| Q7  | Telegram UI props: `weight: '1' \| '2' \| '3'`, `caps`, `plain`.                                                                                                                                                                                                                                                                                                                               |
| Q8  | Color is inherited (`currentColor`). No color class. Callers override with `className`.                                                                                                                                                                                                                                                                                                        |
| Q9  | No margin, rely on preflight.                                                                                                                                                                                                                                                                                                                                                                  |
| Q10 | `data-slot` is the kebab-case export name.                                                                                                                                                                                                                                                                                                                                                     |
| Q11 | Option A, Telegram behavior. `plain` on `LargeTitle`, `Title`, `Headline`, `Subheadline`, default `true`, resets margin with `m-0`; `plain={false}` drops it. `Text` and `Caption` have no `plain` prop and always get `m-0`. Q9 means Minis adds no spacing; `m-0` is a reset. A caller `mt-4` still wins (Tailwind emits `.m-0` before `.mt-4`); a caller `m-2` replaces `m-0` through `cn`. |

**S rows: size and line height.**

| Id  | Role / level                  | Role id         | Classes                                                                                     |
| --- | ----------------------------- | --------------- | ------------------------------------------------------------------------------------------- |
| S1  | `LargeTitle`                  | `large-title`   | `text-(length:--minis-font-size-large-title) leading-(--minis-line-height-large-title)`     |
| S2  | `Title` level `'1'`           | `title-1`       | `text-(length:--minis-font-size-title-1) leading-(--minis-line-height-title-1)`             |
| S3  | `Title` level `'2'` (default) | `title-2`       | `text-(length:--minis-font-size-title-2) leading-(--minis-line-height-title-2)`             |
| S4  | `Title` level `'3'`           | `title-3`       | `text-(length:--minis-font-size-title-3) leading-(--minis-line-height-title-3)`             |
| S5  | `Headline`                    | `headline`      | `text-(length:--minis-font-size-headline) leading-(--minis-line-height-headline)`           |
| S6  | `Subheadline` level `'1'`     | `subheadline-1` | `text-(length:--minis-font-size-subheadline-1) leading-(--minis-line-height-subheadline-1)` |
| S7  | `Subheadline` level `'2'`     | `subheadline-2` | `text-(length:--minis-font-size-subheadline-2) leading-(--minis-line-height-subheadline-2)` |
| S8  | `Text`                        | `text`          | `text-(length:--minis-font-size-text) leading-(--minis-line-height-text)`                   |
| S9  | `Caption` level `'1'`         | `caption-1`     | `text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1)`         |
| S10 | `Caption` level `'2'`         | `caption-2`     | `text-(length:--minis-font-size-caption-2) leading-(--minis-line-height-caption-2)`         |

**W rows: weight.**

| Id  | `weight`        | Step token              | Class                                 |
| --- | --------------- | ----------------------- | ------------------------------------- |
| W1  | `'1'`           | `--minis-font-weight-1` | `font-(weight:--minis-font-weight-1)` |
| W2  | `'2'`           | `--minis-font-weight-2` | `font-(weight:--minis-font-weight-2)` |
| W3  | `'3'` (default) | `--minis-font-weight-3` | `font-(weight:--minis-font-weight-3)` |

---

## Still open / deferred (need owner call)

| Topic                                                | Lean                                                | Why still open                                                                      | Sources                                                                                                                                                                                                                                                                                                 |
| ---------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public `weight` API                                  | Telegram/VKUI `'1'\|'2'\|'3'` vs Radix `light…bold` | Numeric CSS weights UNVERIFIED; named weights are clearer but diverge from Telegram | Telegram `Typography.tsx`; [Radix Typography](https://www.radix-ui.com/themes/docs/theme/typography); [VKUI weight notes](https://vkui.io/7.7.1/components/typography/)                                                                                                                                 |
| `caps` / `plain` / VKUI `normalize`·`inline`·`align` | Useful layout knobs                                 | Not in owner brief — don’t expand v1 without ask                                    | Telegram; [VKUI Title API](https://vkui.io/components/title/)                                                                                                                                                                                                                                           |
| Telegram iOS vs base type forks                      | Likely defer                                        | Minis already themes via Unibridge; dual platform type forks need design            | Telegram UI platform usage (secondary)                                                                                                                                                                                                                                                                  |
| Truncation helpers                                   | Later                                               | Useful (cells), but Apple warns against heavy truncation at large sizes             | Radix `truncate`; [VKUI EllipsisText](https://github.com/VKCOM/VKUI/blob/master/packages/vkui/src/components/Typography/EllipsisText/EllipsisText.tsx); WeUI media-box ellipsis; TDesign `ellipsis`; [Apple HIG Dynamic Type](https://developer.apple.com/design/human-interface-guidelines/typography) |
| Separate `Paragraph` / `Footnote`                    | Defer                                               | Owner list has `Text` + `Caption` only; margins/`Component="p"` may be enough       | VKUI; TDesign                                                                                                                                                                                                                                                                                           |
| Full Dynamic Type sync in WebView                    | Desire yes, mechanism UNVERIFIED                    | Host/WebView font-scale behavior not confirmed for Minis                            | Apple HIG                                                                                                                                                                                                                                                                                               |
| TDesign Title `level=h*`                             | Attractive Open                                     | Cleaner teaching model; conflicts with Telegram visual `level`                      | [TDesign Typography](https://tdesign.tencent.com/miniprogram/components/typography)                                                                                                                                                                                                                     |
| TDesign Text `theme` / copyable / mark               | Defer v1                                            | Overlaps existing Minis text color tokens; not in owner list                        | TDesign docs; Minis `docs/llms.txt` text tokens                                                                                                                                                                                                                                                         |

---

## Shared base — `Typography` (candidate)

Working sketch for discussion. **Not an invitation to implement** and not a frozen contract.

### Role

Low-level text wrapper that would apply shared typographic concerns (weight / capitalization / polymorphic element / optional margin reset) so role components stay thin — _if_ the owner keeps a shared base.

### Key props (under discussion)

| Prop                               | Intent                                  | Analyst status                                                                               |
| ---------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------- |
| `Component`                        | Polymorphic element or component type   | **Recommend** (R2). Default on base often `'span'` (Telegram). Role components may override. |
| `weight`                           | Shared emphasis axis                    | **Open** — Telegram `'1'\|'2'\|'3'` (default `'3'`) vs Radix named weights                   |
| `caps`                             | Uppercase transform                     | **Open** (Telegram)                                                                          |
| `plain`                            | Margin reset / “unstyled box”           | **Open** (Telegram default `true`); `Text`/`Caption` omit in Telegram                        |
| `className` + native element props | Standard React 19 element props + `ref` | **Recommend** per `AGENTS.md` if/when built                                                  |
| `children`                         | Text content                            | **Recommend**                                                                                |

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
3. Recommend `caps` / `plain`?
4. Exact `data-slot` value(s)?
5. Inheritance: do all six re-export the same weight/caps surface?

**Source & why for Minis:** Telegram `TypographyProps` is the closest verified match to the owner brief. Radix/MUI confirm polymorphism belongs on the base. Minis must re-home the idea onto `tv` + theme tokens without copying Telegram CSS variable names.

---

## Candidate components

Per-component sketches for decision-making. Status columns mean analyst stance, not shipped API.

### `Caption`

#### Role

Small descriptive labels and annotations.

#### Default element

`span` (Telegram verified). Owner brief did not restate the default — catalog uses Telegram verification.

#### Key props

| Prop                    | Notes                                             | Status                           |
| ----------------------- | ------------------------------------------------- | -------------------------------- |
| `level`                 | Typographic size axis `'1' \| '2'`; default `'1'` | **Recommend** (owner + Telegram) |
| `Component`             | Override element                                  | **Recommend**                    |
| Shared Typography props | See base                                          | Partial / Open per base          |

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

| Prop                    | Notes                | Status                                                    |
| ----------------------- | -------------------- | --------------------------------------------------------- |
| `Component`             | Customizable element | **Recommend** (owner “customizable”)                      |
| Shared Typography props | See base             | Partial / Open                                            |
| `level`                 | —                    | **Not in Telegram Headline**; do not add without approval |

#### Peculiarities

- Single visual style (no `level` in Telegram).
- Semantically a heading; consumers should keep document outline sensible via `Component` when needed (R9).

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

| Prop                    | Notes                                     | Status                              |
| ----------------------- | ----------------------------------------- | ----------------------------------- |
| `Component`             | Override when another `h1` already exists | **Recommend**                       |
| Shared Typography props | See base                                  | Partial / Open                      |
| `level`                 | —                                         | **Not adopted** (Telegram has none) |

#### Peculiarities

- Strongest title in the set; prefer one primary `LargeTitle` / `h1` per view unless `Component` remaps.
- Apple Large Title is a Dynamic Type style — naming alignment only; sizes **not** copied.

#### Out of scope

- Navigation large-title collapse behaviors (iOS nav bar) — not requested

#### Open questions

1. Interaction with the host shell header / `MinisProvider` header surfaces — **UNVERIFIED**.
2. Default `weight`?

**Source & why for Minis:** Owner item 3; Telegram `LargeTitle.tsx`; Apple Large Title naming.

---

### `Subheadline`

#### Role

Secondary heading / subheading under a title or section.

#### Default element

`h6` (owner + Telegram verified).

#### Key props

| Prop                    | Notes                            | Status                |
| ----------------------- | -------------------------------- | --------------------- |
| `level`                 | Size `'1' \| '2'`; default `'1'` | **Recommend**         |
| `Component`             | Override element                 | **Recommend** (owner) |
| Shared Typography props | See base                         | Partial / Open        |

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

| Prop                    | Notes                                      | Status                                                |
| ----------------------- | ------------------------------------------ | ----------------------------------------------------- |
| `Component`             | e.g. `p`, `label`, `div`                   | **Recommend**                                         |
| Shared Typography props | Extends Typography; Telegram omits `plain` | **Open** mirror                                       |
| `level`                 | —                                          | **Not in Telegram Text**; do not add without approval |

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

| Prop                    | Notes                                                  | Status                                              |
| ----------------------- | ------------------------------------------------------ | --------------------------------------------------- |
| `level`                 | `'1' \| '2' \| '3'` — emphasis **and** default tag map | **Recommend**                                       |
| Default tag map         | `'1'→h2`, `'2'→h3`, `'3'→h4'`                          | **Recommend** from Telegram unless design overrides |
| `Component`             | Full override of element                               | **Recommend** (owner)                               |
| Shared Typography props | See base                                               | Partial / Open                                      |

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

| Case                                                  | Guidance                                                                        | Source                                                                                                                     |
| ----------------------------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Two visual “page titles” on one screen                | Remap extras with `Component` (e.g. `LargeTitle Component="h2"`)                | Radix `as`, MUI `component`, R9                                                                                            |
| Visual title that must not be a heading               | `Component="div"` / `span`                                                      | Same; VKUI titles default to `span` — Minis prefers semantic defaults from Telegram/owner where specified                  |
| Heading outline vs visual size conflict               | Prefer changing `Component`, not inventing a second size API                    | Radix Heading docs; TDesign `level` as tag names is an alternative **Open** model                                          |
| Truncation in dense cells                             | Prefer avoiding truncation at large text sizes; optional truncate / clamp later | Apple HIG; Radix `truncate`; VKUI `EllipsisText`; WeUI media-box ellipsis; TDesign `ellipsis` — all **Open** for Minis API |
| Markdown / CMS HTML                                   | Out of this group — typeset/prose path                                          | shadcn Typeset / Typography docs                                                                                           |
| User font scaling                                     | Desire to respect readability; WebView mechanism **UNVERIFIED**                 | Apple HIG                                                                                                                  |
| Weight on small caption text                          | Avoid illegible light weights                                                   | Apple HIG legibility notes                                                                                                 |
| System font vs custom brand font                      | Default to host/system stack for Mini Apps                                      | WeChat design guide §5.1 (R10)                                                                                             |
| Body vs “set” text margins                            | Single `Text` + `Component="p"` unless owner adds `Paragraph`                   | VKUI `Text`/`Paragraph` split; TDesign `t-paragraph` — deferred                                                            |
| Caps on footnotes / captions                          | Optional `caps` later; not required for v1                                      | Telegram + VKUI `Caption`/`Footnote`                                                                                       |
| Cross-host Mini App parity (Telegram vs WeChat sizes) | Do not force one host’s pt table onto another; map roles, not pixels            | WeChat ladder vs Apple/Telegram tokens — sizes **Open**                                                                    |

---

## Out of scope (Typography group, this revision)

- Any code under `packages/minis/src/components/ui/` until an approved Typography component spec
- Invented design tokens, px/rem tables, or SF Pro / Roboto / PingFang embedding
- Non-typography UI (buttons, cells, inputs, in-app navigation) — other groups get their own files under `docs/components/` when that group is taken into analytics
- **VKUI navigation / structure:** Epic, View, Panel, Root, and similar iOS-copied web navigation shells (explicit exclusion)

---

## Open questions (block decisions and implementation)

Resolve with the owner before the first Typography component spec leaves the Approval Gate:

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

1. Owner adds, renames, or drops Typography candidates → update **Candidate members** and the matching section; record decisions explicitly.
2. For each candidate: role, likely default element, key props under discussion, peculiarities, out of scope, open questions, **Source & why**.
3. Mark unknowns **Open** / **UNVERIFIED** — never invent sizes or tokens.
4. After decisions: open `docs/plans/component-spec-template.md` specs; only then implement.
5. When a component ships: note the PR / export path here and update `docs/llms.txt` in the same implementation task.
6. New non-typography groups belong in a new file + the index in [`README.md`](./README.md), not in this document.
