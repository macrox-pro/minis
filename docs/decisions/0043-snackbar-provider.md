# ADR 0043: Scoped Snackbar commands and portal-wide presentation

Status: accepted (2027-01-02)

Owner approval: 2027-01-02, R80C1FB4F revision 2; independent review T3 PASS (#56).

## Context

Snackbar already supports standalone controlled and uncontrolled instances. A command API is needed for event handlers, while standalone instances must continue to work. Multiple React providers can share one Minis portal target, so a provider-local queue or visible-item cap can overlap cards and cannot coordinate focus or exit.

The approved interaction model combines nearest-provider command ownership with one presentation coordinator per actual portal Element. It retains newest-at-front stack behavior in bounded batches while FIFO-admitting pending items. Physical presentation is shared by all providers and standalone Snackbars on a target; command authority stays with the owner that created an item.

## Decision

Add SnackbarProvider and useSnackbar. The provider renders its children through context without a wrapper element or visual recipe. The hook throws a clear error when no provider is in scope and returns stable add, dismiss and clear methods tied to the nearest provider. An add returns a provider-unique string synchronously, generated from a useId prefix and a local counter. Unknown or stale ids and cross-owner commands are no-ops. Unmount removes that provider’s records and listeners.

SnackbarOptions contains content, before, action, duration, closeLabel and motion. Map content to the existing Snackbar children slot. Keep Snackbar’s ref, open/defaultOpen/onOpenChange, children, before, action, closeLabel and duration contract. The standalone component continues to own its requested state; the provider owns and controls each declarative Snackbar it creates. Use Snackbar as the sole MinisPortal renderer for every card. Do not add a singleton manager, custom ids, upsert, public position or limit props, or a second announcement component.

Resolve duration per add, then nearest provider, then the shared 4000ms default. A duration of 0 is persistent. Resolve closeLabel per add, then provider, then the shared Close label. Snapshot each valid motion field at add time: per-add, nearest provider, then actual portal CSS defaults. Provider-local settings and handles do not cross nested-provider boundaries.

### One admission authority per portal target

Extend the existing Snackbar target registry to exactly one private coordinator per actual usePortalTarget Element, held in a WeakMap. Create one record for each provider add and each standalone open. Allocate a portal-monotonic ticket synchronously in add-call order or, for a standalone instance, in layout-effect registration order. SSR additions do not register. When a portal root changes, unregister and register exactly once. Do not register a provider-managed Snackbar a second time through its component.

Use a per-target subscription and immutable snapshots with useSyncExternalStore. Every update is atomic before notifying the mounted providers and standalones. Provider dismiss and clear only affect entries owned by that provider; all occupants on the target share visual order and slot admission.

Use one physical three-slot batch per target, including cards still exiting, plus a FIFO pending list. Admit by ticket order into each fresh batch. Place newly admitted items at the front, preserving current newest-front presentation. Seal a batch when it reaches three admitted items, when any occupant first closes, or when focus enters the front. Never insert into a sealed batch after blur or vacancy. A cleared pending item never renders. A caller-owned standalone component can remain mounted while queued, but its queued state renders no portal node, timer or announcement.

When the last slot in a batch is released, atomically admit the next up to three FIFO tickets. Reverse only the presentation order inside that new batch to restore newest-front behavior. An unsealed batch can accept later tickets. This bounds overtaking at two items while preventing an endless stream of new arrivals from starving an older pending item.

No later batch bypasses a persistent or focused front. This intentional head-of-line blocking continues until manual dismissal, owner unmount, or blur followed by the remaining timeout. Every front keeps a Close action. Applications needing independent simultaneous presentation use separate MinisProvider roots. This knowingly gives up partially filling a sealed batch in favor of bounded overtaking and stable focus.

### Interaction and focus

The fixed bottom safe-area outer data-slot=snackbar owns stack position, index, height, visibility and restack. A new inner data-slot=snackbar-card owns the painted surface, radius, foreground/background, shadow and padding. The body row contains at most one decorative before, message, optional action and trailing named ghost IconButton close action with inverse colors. Keep at most two visual backs without actions. Only the open front is interactive. Preview and exiting cards are inert and aria-hidden.

The ready front renders its message once with role=status and aria-atomic=true. Do not duplicate the live region in a separate announcer or clone interactive content. Tab reaches the front action and Close; Escape from a focused front dismisses it once and stops propagation. Do not auto-focus. Remember the previous connected focus when focus enters; restore it only if dismissal removes that focus and the action did not move focus elsewhere. Message text may wrap at 320px; controls remain reachable. Ordering is the same at 1024px+.

Only the open front counts down. Hover, focus-within and a hidden document pause the timer; resume with the remaining visible time. A duration change resets that budget. A controlled close request calls onOpenChange(false) once and waits for the actual false prop. Repeated closes, stale completion and dismissal from another owner do nothing. Clearing removes that owner’s pending items and marks only its mounted cards closing. A subsequent add gets a new ticket.

During exit, freeze occupied indices and last height. If several cards close together, retain the entire retiring subset until all of their owned exit animations settle, then compact survivors in their prior relative order once. If a controlled standalone reopens before release, invalidate the retiring generation and retain its slot; reopening after release is a new ticket. Owner unmount releases its records and clears timers, listeners and observers with one publish; StrictMode reconnect must not duplicate entries.

### Motion ownership

The stack outer node uses restack motion on transform, height and opacity for survivors. It is cosmetic and never delays release. The card, including its full painted background, receives the snackbar enter/exit animation; do not animate only the body. Presence waits only for the card’s own finite snackbar-exit animation using the lifecycle barrier in ADR 0045. Ignore stack transitions, descendants, unrelated or infinite animation, and stale generations. If there is no matching animation, motion is zero, or reduced motion applies, remove the card synchronously after commit without an artificial wait.

## Alternatives rejected

- Global Sonner-style Toaster and toast functions: a module-level manager couples unrelated roots and tests, and does not provide nearest-provider ownership.
- A separate ToastProvider/useToast API: introduces a second public noun for the existing Snackbar component.
- Render-prop controlled arrays: duplicates queue authority across callers and can unmount an exiting item before its visual lifecycle completes.
- Provider-local caps: do not coordinate standalones or sibling/nested providers sharing the same physical portal.
- Strict oldest-first visible order: changes current paired Snackbar presentation. The selected batch model keeps newest-front order within bounded groups while FIFO admission limits starvation.
- Continuous newest-first insertion: can starve old pending items; sealing on a third admission, first close or front focus limits each batch to two overtakes.
- A guessed timeout for exit: fails with custom duration, cancellation, reopen, reduced motion, descendant animations and mismatched CSS.

Criteria are one admission owner per physical portal, nearest-provider command isolation, bounded starvation, current front-first presentation, accessible focus stability and event-driven exit completion.

## Migration and breaking changes

Existing standalone Snackbar instances keep their controlled/uncontrolled API and use the shared portal coordinator. Callers can add a provider and call add, dismiss or clear from useSnackbar. No public Snackbar export is renamed. The old assumption that a fourth hidden Snackbar DOM node can render while three cards are visible is replaced by queued caller components with no portal node. Distinct MinisProvider roots are the supported boundary for independent stacks.

## Consequences and verification

Verify owner isolation, nested and sibling providers, standalone/provider mixing on one target, separate targets, FIFO ticket admission, sealed batches, at most two overtakes, persistent front blocking, queued cancellation, close refusal, pause/resume budget, duration reset, focus sealing/restoration, resize/root migration, provider unmount and StrictMode reconnection. Exercise out-of-order Animation.finished results, cancellation rejection, reopen invalidation, a child with infinite animation and survivor restack; none may block unrelated release. Check real DOM ancestry, actual live announcements, keyboard, hover, touch, 320px and 1024px, light/dark and reduced motion. No test relies on arbitrary sleeps.

## References

- [shadcn Base Toast](https://ui.shadcn.com/docs/components/base/toast) and [Sonner](https://ui.shadcn.com/docs/components/base/sonner), accessed 2027-01-02.
- [shadcn Base Toast source](https://github.com/shadcn-ui/ui/blob/9e3d25c63d68a5ea920675164d574a1a7b495029/apps/v4/registry/bases/base/ui/toast.tsx).
- [Base UI 1.10.0 ToastProvider](https://unpkg.com/@base-ui/react@1.10.0/toast/provider/ToastProvider.js) and [toast manager](https://unpkg.com/@base-ui/react@1.10.0/toast/useToastManager.js).
- [Radix Toast 1.3.8 source](https://unpkg.com/@radix-ui/react-toast@1.3.8/dist/index.mjs) and [Sonner 2.0.8 source](https://unpkg.com/sonner@2.0.8/dist/index.mjs), accessed 2027-01-02.
- [ADR 0036](0036-ui-api-audit-additions.md) for the shared Close label and IconButton polymorphism; [ADR 0045](0045-timing.md) for per-portal motion and exit completion.
