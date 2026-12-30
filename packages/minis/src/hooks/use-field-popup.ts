import type { RefObject } from 'react'
import { useEffect, useId, useRef } from 'react'

import { useControllableState } from '../lib/controllable-state'
import { useMediaQuery } from '../lib/use-media-query'

type FieldPopupState = {
  /** The overlay dialog id, wired into `aria-controls` while open. */
  overlayId: string
  isOpen: boolean
  setIsOpen: (next: boolean | ((previous: boolean) => boolean)) => void
  /** Width decides the overlay branch: at/above `md` (48rem) or below it. */
  wide: boolean
  /** The overlay surface ref the focus effect targets after the portal mounts. */
  overlayRef: RefObject<HTMLDivElement | null>
}

type UseFieldPopupOptions = {
  /** Controlled overlay open state. */
  open?: boolean
  /** Initial overlay open state when uncontrolled. */
  defaultOpen?: boolean
  /** Called when the overlay requests opening or closing. */
  onOpenChange?: (open: boolean) => void
  /** The CSS selector of the element the popup focuses once it mounts; supplied by the caller. */
  focusSelector: string
  /** Whether opening the popup moves focus into its content. Defaults to `true`. */
  focusOnOpen?: boolean
}

/**
 * The shared width-based field popup plumbing for field-attached popups
 * (`DatePicker`, the picker modes of `DateInput`/`TimeInput`, `Select` and
 * `MultiSelect`): the dialog id, the `md`-width query (width is the only
 * adaptive input), the controllable open state, and the focus-on-open effect
 * for the caller-supplied `focusSelector`. The logical popup (Popover or
 * Sheet) owns host Back acquisition. The floating focus manager schedules its
 * own initial focus on the next animation frame, so the target focus waits two
 * frames to land after the portal mounts.
 */
function useFieldPopup({
  open,
  defaultOpen,
  onOpenChange,
  focusSelector,
  focusOnOpen = true,
}: UseFieldPopupOptions): FieldPopupState {
  const overlayId = useId()
  const overlayRef = useRef<HTMLDivElement>(null)
  const wide = useMediaQuery('(min-width: 48rem)', false)
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
  })

  useEffect(() => {
    if (!isOpen || !focusOnOpen) return
    let inner = 0
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        const overlay = overlayRef.current ?? document.getElementById(overlayId)
        overlay?.querySelector<HTMLElement>(focusSelector)?.focus({ preventScroll: true })
      })
    })
    return () => {
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [isOpen, overlayId, focusOnOpen, focusSelector])

  return { overlayId, isOpen, setIsOpen, wide, overlayRef }
}

export { useFieldPopup }
export type { FieldPopupState, UseFieldPopupOptions }
