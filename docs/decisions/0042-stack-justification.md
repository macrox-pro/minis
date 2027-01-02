# ADR 0042: Stack main-axis distribution

Status: accepted (2027-01-02)

Owner approval: 2027-01-02, R80C1FB4F revision 2; independent review T3 PASS (#56).

## Context

Stack provides direction, gap and cross-axis alignment but cannot distribute children to opposite ends of its main axis. Examples and callers use repeated flex/justify-between wrappers for that behavior. Any added default must preserve the existing Stack output exactly.

## Decision

Add the optional logical prop justify with the single supported value between. Omission remains the default and emits the same classes and rendered output as today. When set, apply justify-between on the main axis selected by direction. Keep direction, gap and align behavior unchanged. Use Stack in semantically neutral example wrappers where the same layout can be composed without changing the element’s role or selectors.

## Alternatives rejected

- A boolean between prop: describes a layout outcome but does not say which axis receives it and does not scale if more justification modes are approved.
- A justifyContent or raw CSS value: leaks CSS vocabulary into the component API and bypasses the kit’s controlled recipe.
- Add start/center/end/stretch variants: those are outside the approved scope and duplicate current alignment responsibilities.

The criteria are logical axis behavior, one approved distribution value, default parity, existing recipe ownership and no extra public styling surface.

## Migration and breaking changes

This is additive. Existing Stack callers need no changes. Eligible ad hoc flex wrappers may move to Stack with matching direction, gap, align and justify props; retain semantic spans/buttons and internal recipes where swapping the element would alter semantics or selectors.

## Consequences and verification

Between works on row and column main axes only when there is available space, and does not change focus order, action count or child semantics. Verify exact default classes, forwarded props/ref, both axes with two children and spare space, constrained widths and Storybook examples. Review candidate wrappers in Docs, Playground and Storybook; retain exceptions where Stack would change markup semantics. Check at 320px and 1024px+ in light/dark with no new motion.

## References

- [Radix Themes Flex](https://www.radix-ui.com/themes/docs/components/flex), which exposes justify including between without changing its default.
- [ADR 0003](0003-cn-and-tailwind-variants-lite.md) for recipe and class merging, and the existing Stack catalog entry.
