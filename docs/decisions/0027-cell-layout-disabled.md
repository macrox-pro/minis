# ADR 0027: Cell content spacing and disabled behavior

Status: accepted (2026-12-31)

Owner approval: 2026-12-31 (RC8345B63, T10 v2.2).

Context: Chrome measurements showed Cell's subtitle wrapper inherited a 26 px
body line box around a 13 px Caption, increasing the row to 52 px and leaving
about 9 px between title and subtitle glyphs. Inline icon and avatar slots also
kept text line-box height. A `disabled` prop currently reached the div as an
attribute but did not prevent pointer or keyboard activation.

Decision: Give the subtitle wrapper the caption size and line height. Center
leading and trailing media in `flex` slots that do not shrink. Use a 16 px
root gap for icon/photo/avatar layouts. Add `disabled` with Button-matching
precedence: `disabled`, `aria-disabled={true}` or
`aria-disabled="true"` wins over false. A static Cell stays a div without an
implicit role or tab stop and receives disabled opacity plus
`aria-disabled="true"`. A pressable Cell keeps its button role and selected
state, leaves the Tab order, suppresses pointer/Enter/Space activation and
hover/active feedback, and uses the disabled opacity. Do not apply
`pointer-events: none` to the entire row.

Alternatives rejected: negative margin only hides the text gap at today's token
values and fails when host tokens or text zoom change; reducing the body title
role changes unrelated typography; styling a disabled row without guarding its
events still invokes handlers. Replacing the root with a native button can
break current nested content. The measured slot and caption recipe changes
correct their source geometry and preserve the existing root contract.

Evidence: headless Chrome measurement found a 26 px subtitle wrapper and 9 px
glyph gap; the caption tokens are 13/20 px and the control-lg floor is 48 px.
The same measurement showed media slots inflated by inherited line height.
The 16 px gap matches the owner's layout requirement and common list-cell
spacing in MUI and Telegram UI.

Consequences: callers must disable nested controls too because
`aria-disabled` describes the whole subtree; independent actions belong outside
the disabled row. Verify precedence in both directions, static and pressable
states, nested interactive guards, title/subtitle wrapping, centered media and
320 px / 1024 px geometry.
