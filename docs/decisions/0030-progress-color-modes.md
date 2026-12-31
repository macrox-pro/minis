# ADR 0030: Progress gradients and value colors

Status: accepted (2026-12-31)

Owner approval: 2026-12-31 (RC8345B63, T10 v2.2).

Context: Progress has a completion color override but does not support a
spatial gradient or a color that follows numeric value. These are distinct
needs: a gradient varies across the bar while value colors map progress to a
color range.

Decision: Preserve `color` and add mutually exclusive `gradient` and
`valueColors`. `gradient` accepts a CSS linear gradient for the bar. `valueColors`
accepts value-unit stops (`{ value, color }`) used by the bar and completed
steps. Interpolate between neighboring stops with CSS `color-mix(in oklab)`;
clamp outside the first/last stop, ignore nonfinite values and blank colors,
sort without mutating input and let the last duplicate stop win. One valid stop
produces a solid color. New valid modes supersede the legacy completion color;
empty or invalid input falls back to existing behavior. Use `@supports` with a
solid stop fallback instead of parsing colors in JavaScript or probing the DOM.

Alternatives rejected: CSS gradient alone does not map color to value; caller
inline styles leave inconsistent, untyped behavior; JavaScript color parsing
cannot reliably preserve CSS variables and adds conversion complexity. CSS
interpolation stays deterministic in SSR and preserves caller color syntax.
The unsupported-browser fallback is intentionally solid and loses the blend,
but keeps a readable color. Color is never the sole value indicator.

Evidence: Progress already clamps values and reports numeric ARIA state; CSS
`color-mix()` accepts theme variables without a color parser:
[MDN color-mix](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix),
[Ant Design Progress](https://ant.design/components/progress/).

Consequences: share small progress normalization only where both Progress and
CircularProgress need it. Verify custom max, stop boundaries, duplicate and
invalid stops, precedence, completed steps, numeric labels, SSR and the CSS
fallback. No timer or new animation is introduced.
