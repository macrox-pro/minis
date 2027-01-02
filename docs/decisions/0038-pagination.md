# ADR 0038: Required-count pagination with directional icons

Status: accepted (2027-01-02)

Owner approval: 2027-01-02, R80C1FB4F revision 2; independent review T3 PASS (#56).

## Context

Pagination currently permits an omitted pageCount and renders caller children as an alternate navigation path. The two contracts can disagree about the number and identity of pages. The default Storybook max-width also causes examples to wrap even when the story canvas has spare width. Direction controls have text labels but no caller-supplied icon slot.

## Decision

Require pageCount: number and remove children from Pagination’s API and runtime rendering, including the legacy no-count fallback. Preserve controlled/uncontrolled current page, safe count clamping, siblingCount=1, and the behavior where reducing pageCount clamps the display without emitting a change callback.

Add previousIcon and nextIcon as optional ReactNode props. When supplied, each replaces that control’s visible label; previousLabel and nextLabel continue to name the controls and use the localized shared defaults when omitted. Wrap caller icon content decoratively and do not nest interactive content. Use the existing small ghost Button for text controls or the existing ghost IconButton when an icon is present; keep numbered pages as the current Button.

Render one labelled nav. Include first/last pages around the current page and its sibling window, no more than min(pageCount, 2 × siblingCount + 3) numeric controls, and at most two inert ellipses adjacent to their following page. Exactly two directional controls exist and are disabled at their respective boundaries, including a zero-page count. A nonempty page set has exactly one aria-current=page; zero pages have none. Keep surviving controls keyed by page so focus stays on a surviving target.

Prefer intrinsic flex wrapping across the full available width. Keep numeric targets from shrinking, allow long localized labels to wrap, and avoid forced no-wrap clipping or JavaScript width breakpoints. The examples should fill the available story width instead of imposing an unnecessary narrow max-width.

## Alternatives rejected

- Built-in arrows: adds an icon policy exception and removes caller control of visual content.
- Icon plus text: duplicates the control’s directional meaning and unnecessarily widens the example.
- A separate iconOnly boolean: creates a second prop for an intent already expressed by previousIcon/nextIcon.
- Forced nowrap or JavaScript breakpoints: nowrap can clip translated labels and fixed measurements can misestimate fonts and localized text. Intrinsic flex wrapping preserves usable narrow behavior while fitting when room exists.

The criteria are a single count contract, accessible naming independent of visuals, reusable existing controls, and width behavior that adapts to content and available space.

## Migration and breaking changes

Every caller must provide pageCount and remove children-based navigation. Use previousIcon/nextIcon for directional visuals and keep or override previousLabel/nextLabel for accessible names. Remove the WithoutPageCount story. No published export is renamed.

## Consequences and verification

The count is the only source of page identity and boundaries. The responsive examples may wrap at 320px when their measured content exceeds the available width, but should stay on one line when the available width allows it. Verify page-window boundaries, zero/shrinking counts, labels with and without icons, disabled activation, keyboard focus preservation and negative types for missing pageCount/children. Measure child DOMRects and row counts in Storybook and Docs at 320px and 1024px+ in light/dark; include long locale text and icon-only directional controls.

## References

- [shadcn Base Pagination](https://ui.shadcn.com/docs/components/base/pagination) and pinned [source](https://github.com/shadcn-ui/ui/blob/9e3d25c63d68a5ea920675164d574a1a7b495029/apps/v4/registry/bases/base/ui/pagination.tsx), accessed 2027-01-02.
- [WAI-ARIA Navigation Landmark Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/examples/navigation.html) and [ADR 0036](0036-ui-api-audit-additions.md) for shared component-owned labels.

## Update (2027-01-02)

Owner correction: built-in chevron icons are the default Previous/Next visual; private component-owned affordance icons are allowed by ADR 0022. `previousIcon`/`nextIcon` replace those chevrons, while explicit `previousLabel`/`nextLabel` render visible text controls and keep their accessible names. This supersedes the rejected built-in-arrows and intrinsic-wrap decisions above: the nav is a full-width `flex-nowrap` row, page groups and text direction controls stretch with `flex-1 min-w-0`, page buttons use `px-0` and `flex-1`, and icon-only direction buttons stay square `IconButton`s. Responsive labels shrink/wrap inside their stretched controls instead of wrapping the row.
