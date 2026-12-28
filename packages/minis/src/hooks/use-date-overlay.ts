import type { ReactNode, RefObject } from 'react'
import { useEffect, useId, useRef } from 'react'

import { useControllableState } from '../lib/controllable-state'
import { useMediaQuery } from '../lib/use-media-query'
import { useHostBackButton } from './use-host-back-button'

/** The day button the overlay calendar should focus once the portal mounts. */
const calendarFocusSelector = '[data-slot="calendar-day"][tabindex="0"]'

type DateOverlayState = {
  /** The overlay dialog id, wired into `aria-controls` while open. */
  overlayId: string
  isOpen: boolean
  setIsOpen: (next: boolean | ((previous: boolean) => boolean)) => void
  /** Width decides the overlay branch: at/above `md` (48rem) or below it. */
  wide: boolean
  /** The overlay surface ref the focus effect targets after the portal mounts. */
  overlayRef: RefObject<HTMLDivElement | null>
  /** The host back binding element; render it beside the field (a no-op without a provider). */
  backButton: ReactNode
}

type UseDateOverlayOptions = {
  /** Controlled overlay open state. */
  open?: boolean
  /** Initial overlay open state when uncontrolled. */
  defaultOpen?: boolean
  /** Called when the overlay requests opening or closing. */
  onOpenChange?: (open: boolean) => void
  /** The element the overlay focuses once it mounts; defaults to the calendar tab stop. */
  focusSelector?: string
}

/**
 * The shared width-based date overlay plumbing of the Forms date family
 * (DatePicker and the picker modes of DateInput/TimeInput): the dialog id, the
 * `md`-width query (width is the only adaptive input), the controllable open
 * state, the LIFO host back acquisition, and the focus-on-open effect. The
 * floating focus manager schedules its own initial focus on the next animation
 * frame, so the target focus waits two frames to land after the portal mounts.
 */
function useDateOverlay({
  open,
  defaultOpen,
  onOpenChange,
  focusSelector = calendarFocusSelector,
}: UseDateOverlayOptions): DateOverlayState {
  const overlayId = useId()
  const overlayRef = useRef<HTMLDivElement>(null)
  const wide = useMediaQuery('(min-width: 48rem)', false)
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
  })

  const backButton = useHostBackButton(() => setIsOpen(false), isOpen)

  useEffect(() => {
    if (!isOpen) return
    let inner = 0
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        const overlay = overlayRef.current ?? document.getElementById(overlayId)
        overlay?.querySelector<HTMLButtonElement>(focusSelector)?.focus({ preventScroll: true })
      })
    })
    return () => {
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [isOpen, overlayId, focusSelector])

  return { overlayId, isOpen, setIsOpen, wide, overlayRef, backButton }
}

export { useDateOverlay }
export type { DateOverlayState, UseDateOverlayOptions }
