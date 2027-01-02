# ADR 0041: Keep Tooltip arrow and bubble in one animated surface

Status: accepted (2027-01-02)

Owner approval: 2027-01-02, R80C1FB4F revision 2; independent review T3 PASS (#56).

## Context

FloatingSurface currently renders Floating UI’s decorative arrow as a sibling before the animated tooltip content. The positioning element owns Floating UI’s placement transform and z-index; the content sibling owns the entrance/exit animation and stacking context. During opening the arrow can be fully visible while the bubble is transparent, and during closing it can remain detached after the bubble fades. The issue is transient at default motion and is not a settled-position gap.

The baseline was inspected in static Storybook with Chromium 160.0.8195.19 at 1440×900. At 0/80/160ms, all twelve placements showed zero settled geometric gap or at most about 1.5px before the change; at the exit sample, the bubble could be transparent while the sibling arrow was still opaque. A DOM-only experiment moving the arrow inside the animated surface measured zero base-edge gap for all twelve placements at all three samples.

## Decision

When Tooltip showArrow is enabled, render the aria-hidden FloatingArrow inside the same positioned, styled and animated tooltip-content wrapper as the text bubble. Give that wrapper relative positioning and visible overflow so the SVG remains attached and is not clipped. Keep the existing arrow size, fill and text foreground treatment.

Do not change the outer Floating UI positioning element, its transform, refs, placement, offset, flip, shift, autoUpdate or portal behavior. Do not add a separate animation or stacking context for the arrow. Tooltip’s motion override uses the shared portal timing rules in ADR 0045.

## Alternatives rejected

- Raise the arrow’s z-index: changes paint order but does not synchronize opacity or geometry with the bubble.
- Animate the Floating UI outer element: it owns the placement transform, so adding animation there can replace or corrupt positioning.
- Duplicate a transform on the sibling arrow: introduces a second geometry calculation that can drift after flip, shift or resize.
- Add another floating surface: duplicates positioning and would not keep the visual pair in one animation lifecycle.

The criteria are one visual surface, unchanged Floating UI geometry, correct attachment across placements and one close lifecycle for both decorative parts.

## Migration and breaking changes

There is no public Tooltip API or export rename. The existing showArrow prop and all placement behavior remain. The changed internal parent relationship is intentional; tests that only assert arrow existence should also assert common surface ancestry.

## Consequences and verification

The arrow and bubble now share opacity, transform and stacking during both entrance and exit. Test parent ancestry and aria-hidden semantics. Browser verification covers all twelve placements, flip/shift near viewport edges, opening and closing samples, scrolling, reduced motion and cancellation. Check Popover and Dropdown surfaces remain unchanged and verify their shared FloatingSurface clipping, positioning and focus behavior.

## References

- Installed [Floating UI FloatingArrow](https://floating-ui.com/docs/floatingarrow) behavior and [useFloating positioning](https://floating-ui.com/docs/usefloating), accessed 2027-01-02.
- Approved local baseline and DOM experiment on revision base aaa5c96, Chromium 160.0.8195.19; recorded observations above.
- [ADR 0045](0045-timing.md) owns portal-specific motion propagation and close completion.
