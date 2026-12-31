# ADR 0028: Prevent implicit overlay dismissal

Status: accepted (2026-12-31)

Owner approval: 2026-12-31 (RC8345B63, T10 v2.2).

Context: Important forms may need to retain an overlay until the user chooses
an explicit action. Existing modal and popover dismissal includes backdrop or
outside press, Escape, host Back and focus-out. Blocking only a backdrop press
while leaving focus-out enabled would still dismiss a Popover when focus moves
to the clicked outside control.

Decision: Add `dismissible?: boolean` to Modal, Sheet, ActionSheet and Popover,
default `true`. `false` prevents every implicit exit: backdrop/outside press,
Escape, host Back and Popover focus-out. It emits no close callback for those
blocked attempts. Keep the host Back handler registered while a locked overlay
is open and consume Back so an underlying route cannot close. Keep Popover
Tab/Shift+Tab available without dismissing. Explicit controlled close buttons
and the Popover trigger remain effective. Modal focus trapping and scroll lock
remain in place.

When dismissal is locked, the surface must provide a reachable explicit exit,
including recovery from busy or error states. This opt-in intentionally departs
from the APG dialog Escape recommendation; default behavior remains unchanged.

Alternatives rejected: outside-only prevention leaves important work
vulnerable to Escape or host Back; separate per-path flags create combinations
not required by the product; changing default dismissal breaks established
overlays. A single opt-in full lock protects the approved high-stakes form
case. Verify default parity, every blocked path, live prop changes, nested
overlay Back LIFO, release counts, explicit close, controlled refusal and
Popover focus transfer.

Evidence: the overlay stack already owns host Back in LIFO order; Floating UI
focus-out dismissal must be disabled together with outside press. The
[WAI-ARIA modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
recommends Escape as a close command, so the explicit recovery requirement is
part of this deliberate opt-in exception.
