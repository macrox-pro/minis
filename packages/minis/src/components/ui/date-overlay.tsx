import type { ComponentProps, ReactElement, ReactNode, RefObject } from 'react'
import { useRef } from 'react'

import { useDateOverlay } from '../../hooks/use-date-overlay'
import { tv } from '../../lib/cn'
import { Popover } from './popover'
import { Sheet } from './sheet'

type DateOverlayProps = {
  /** Width decides the branch: at/above `md` (48rem) Popover, below it Sheet. */
  wide: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The overlay dialog id from `useDateOverlay`. */
  overlayId: string
  /** The overlay surface ref from `useDateOverlay`. */
  overlayRef: RefObject<HTMLDivElement | null>
  /** Accessible name of the overlay dialog. */
  label: string
  /** The element that toggles the Popover; the Sheet path renders it in the field instead. */
  trigger: ReactElement
  /** Popover surface classes; the shared calendar width by default. */
  className?: string
  children: ReactNode
}

/**
 * The shared width-based overlay branch of the Forms date family: a `Popover`
 * anchored `bottom-start` at or above the `md` width (48rem) and a bottom
 * `Sheet` below it, with the dialog id and label wired identically on both
 * surfaces. Open state, host back and focus plumbing live in `useDateOverlay`.
 */
function DateOverlay({
  wide,
  open,
  onOpenChange,
  overlayId,
  overlayRef,
  label,
  trigger,
  className,
  children,
}: DateOverlayProps) {
  if (wide) {
    return (
      <Popover
        open={open}
        onOpenChange={onOpenChange}
        trigger={trigger}
        placement="bottom-start"
        id={overlayId}
        aria-label={label}
        className={className ?? 'w-[min(20rem,calc(100vw-1rem))]'}
        ref={overlayRef}
      >
        {children}
      </Popover>
    )
  }
  return (
    <Sheet ref={overlayRef} open={open} onOpenChange={onOpenChange} title={label} id={overlayId}>
      {children}
    </Sheet>
  )
}

const dateOverlayTriggerVariants = tv({
  base: 'inline-flex size-control-sm items-center justify-center rounded-control text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-disabled',
})

/** Slot and accessible-name wiring of an overlay-trigger icon button inside a field. */
type DateOverlayTriggerProps = Omit<ComponentProps<'button'>, 'type' | 'children'> & {
  /** The button `data-slot`, such as `date-input-picker`. */
  slot: string
  /** Accessible name, such as `Open calendar`. */
  label: string
  /** Whether the attached overlay is open. */
  open: boolean
  /** The overlay id wired into `aria-controls` while open. */
  controls?: string
  /** Decorative icon rendered inside the button. */
  icon: ReactNode
}

/**
 * The trailing icon button of the masked date/time inputs that opens an
 * overlay: a native `type="button"` with `aria-haspopup="dialog"` and
 * `aria-expanded`, so it never submits a form and keeps the overlay link.
 */
function DateOverlayTrigger({ slot, label, open, controls, icon, className, ...props }: DateOverlayTriggerProps) {
  return (
    <button
      type="button"
      data-slot={slot}
      aria-label={label}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? controls : undefined}
      className={dateOverlayTriggerVariants({ className })}
      {...props}
    >
      {icon}
    </button>
  )
}

/** Render-prop controls handed to the overlay content. */
type DateOverlayPickerContent = {
  /** Close the overlay without reverting an already committed value. */
  close: () => void
}

type DateOverlayPickerProps = {
  /** The trigger button `data-slot`. */
  slot: string
  /** Accessible name of the trigger button. */
  label: string
  /** Accessible name of the overlay dialog. */
  dialogLabel: string
  /** Disables the trigger and prevents it from opening. */
  disabled?: boolean
  /** Element focused inside the portal once open; defaults to the calendar tab stop. */
  focusSelector?: string
  /** Decorative icon rendered inside the trigger button. */
  icon: ReactNode
  children: (controls: DateOverlayPickerContent) => ReactNode
}

/**
 * The shared trigger-plus-overlay composition of the picker modes of
 * `DateInput` and `TimeInput`: the trigger sits in the field's trailing
 * adornment, and the width query picks the `Popover` (at or above `md`) or the
 * bottom `Sheet` (below `md`) from `DateOverlay` over the shared
 * `useDateOverlay` state, host back binding and focus-on-open effect. Focus
 * returns to the trigger on dismissal; the trigger guards disabled clicks and
 * never submits a form.
 */
function DateOverlayPicker({
  slot,
  label,
  dialogLabel,
  disabled = false,
  focusSelector,
  icon,
  children,
}: DateOverlayPickerProps) {
  const { overlayId, isOpen, setIsOpen, wide, overlayRef, backButton } = useDateOverlay({ focusSelector })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const trigger = (
    <DateOverlayTrigger
      ref={triggerRef}
      slot={slot}
      label={label}
      open={isOpen}
      controls={overlayId}
      disabled={disabled}
      icon={icon}
      onClick={(event) => {
        if (event.defaultPrevented || disabled) return
        // At/above md the Popover owns the click toggle; below md this toggles the Sheet.
        if (wide) return
        if (!isOpen) triggerRef.current?.focus({ preventScroll: true })
        setIsOpen(!isOpen)
      }}
    />
  )
  const overlay = (
    <DateOverlay
      wide={wide}
      open={isOpen}
      onOpenChange={setIsOpen}
      overlayId={overlayId}
      overlayRef={overlayRef}
      label={dialogLabel}
      trigger={trigger}
    >
      {children({ close: () => setIsOpen(false) })}
    </DateOverlay>
  )
  if (wide) {
    return (
      <>
        {overlay}
        {backButton}
      </>
    )
  }
  return (
    <>
      {trigger}
      {overlay}
      {backButton}
    </>
  )
}

export { DateOverlay, DateOverlayPicker, DateOverlayTrigger }
export type { DateOverlayPickerContent, DateOverlayPickerProps, DateOverlayProps, DateOverlayTriggerProps }
