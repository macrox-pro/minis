import type { ComponentProps, ReactElement, ReactNode, RefObject } from 'react'
import { useRef } from 'react'

import { useFieldPopup } from '../../hooks/use-field-popup'
import { cn } from '../../lib/cn'
import { FloatingSurface } from './floating'
import { IconButton } from './icon-button'
import { quietIconButtonVariants } from './internal-icon-button'
import type { PopoverProps } from './popover'
import { popoverVariants } from './popover'
import { Sheet } from './sheet'

type FieldPopupProps = {
  /** Width decides the branch: at/above `md` (48rem) Popover, below it Sheet. */
  wide: boolean
  /** `anchored` keeps a non-modal popup attached to an inline input at every width. */
  presentation?: 'responsive' | 'anchored'
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The overlay dialog id from `useFieldPopup`. */
  overlayId: string
  /** The overlay surface ref from `useFieldPopup`. */
  overlayRef: RefObject<HTMLDivElement | null>
  /** Accessible name of the overlay dialog. */
  label: string
  /** The element that toggles the Popover; the Sheet path renders it in the field instead. */
  trigger: ReactElement
  /** Popover surface classes; defaults to the shared 20rem field popup width. */
  className?: string
  /** Keeps the wide Popover at least as wide as its trigger and bounds the list height to the viewport. */
  matchTriggerWidth?: boolean
  /** Per-surface enter and exit durations in milliseconds. */
  motion?: { enter?: number; exit?: number }
  /** Returns true when an outside press target belongs to the field composite and keeps the popup open. */
  ignoreOutsidePress?: (target: EventTarget | null) => boolean
  children: ReactNode
}

/**
 * The wide branch of the shared field popup. It mirrors `Popover` while
 * exposing the optional trigger-width match used by the custom selects.
 */
function FieldPopupPopover({
  className,
  trigger,
  placement = 'bottom-start',
  matchTriggerWidth = false,
  ignoreOutsidePress,
  role,
  mode = 'click',
  manageFocus = true,
  ...props
}: PopoverProps & {
  matchTriggerWidth?: boolean
  ignoreOutsidePress?: (target: EventTarget | null) => boolean
  role?: 'dialog'
  mode?: 'click' | 'manual'
  manageFocus?: boolean
}) {
  return (
    <FloatingSurface
      mode={mode}
      role={role}
      slot="popover"
      trigger={trigger}
      surfaceClassName={popoverVariants({ className })}
      placement={placement}
      matchTriggerWidth={matchTriggerWidth}
      ignoreOutsidePress={ignoreOutsidePress}
      manageFocus={manageFocus}
      {...props}
    />
  )
}

/**
 * The shared width-based field popup for field-attached dialogs: a `Popover`
 * anchored `bottom-start` at or above the `md` width (48rem) and a bottom
 * `Sheet` below it, with the dialog id and label wired identically on both
 * surfaces. The wide Popover defaults to a 20rem width
 * (`w-[min(20rem,calc(100vw-1rem))]`, capped to the viewport) and accepts
 * `className` overrides. Open state and focus plumbing live in
 * `useFieldPopup`; the active Popover/Sheet owns host Back acquisition.
 */
function FieldPopup({
  wide,
  presentation = 'responsive',
  open,
  onOpenChange,
  overlayId,
  overlayRef,
  label,
  trigger,
  className,
  matchTriggerWidth,
  motion,
  ignoreOutsidePress,
  children,
}: FieldPopupProps) {
  const anchored = presentation === 'anchored'
  if (wide || anchored) {
    return (
      <FieldPopupPopover
        open={open}
        onOpenChange={onOpenChange}
        trigger={trigger}
        placement="bottom-start"
        id={overlayId}
        aria-label={label}
        className={cn(
          className ?? 'w-[min(20rem,calc(100vw-1rem))]',
          matchTriggerWidth && 'max-w-[calc(100vw-1rem)] min-w-[var(--minis-floating-reference-width,0px)]',
        )}
        ref={overlayRef}
        matchTriggerWidth={matchTriggerWidth}
        motion={motion}
        ignoreOutsidePress={ignoreOutsidePress}
        role={anchored ? undefined : 'dialog'}
        mode={anchored ? 'manual' : 'click'}
        manageFocus={!anchored}
      >
        {children}
      </FieldPopupPopover>
    )
  }
  return (
    <Sheet ref={overlayRef} open={open} onOpenChange={onOpenChange} title={label} id={overlayId} motion={motion}>
      {children}
    </Sheet>
  )
}

/** Slot and accessible-name wiring of an internal field popup trigger icon button. */
type FieldPopupTriggerProps = Omit<ComponentProps<'button'>, 'type' | 'children'> & {
  /** The button `data-slot`, supplied by the owning field picker. */
  slot: string
  /** Accessible name of the trigger button, supplied by the owning field picker. */
  label: string
  /** Whether the attached overlay is open. */
  open: boolean
  /** The overlay id wired into `aria-controls` while open. */
  controls?: string
  /** Decorative icon rendered inside the button. */
  icon: ReactNode
}

/**
 * The internal trailing icon button of a field popup picker: a native
 * `type="button"` with `aria-haspopup="dialog"` and `aria-expanded`, so it
 * never submits a form and keeps the popup link.
 */
function FieldPopupTrigger({ slot, label, open, controls, icon, className, ...props }: FieldPopupTriggerProps) {
  return (
    <IconButton
      type="button"
      size="sm"
      data-slot={slot}
      aria-label={label}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? controls : undefined}
      className={quietIconButtonVariants({ className })}
      {...props}
    >
      {icon}
    </IconButton>
  )
}

/** Render-prop controls handed to the overlay content. */
type FieldPopupPickerContent = {
  /** Close the overlay without reverting an already committed value. */
  close: () => void
}

type FieldPopupPickerProps = {
  /** The trigger button `data-slot`. */
  slot: string
  /** Accessible name of the trigger button. */
  label: string
  /** Accessible name of the overlay dialog. */
  dialogLabel: string
  /** Disables the trigger and prevents it from opening. */
  disabled?: boolean
  /** CSS selector of the element focused inside the portal once open; supplied by the caller. */
  focusSelector: string
  /** Decorative icon rendered inside the trigger button. */
  icon: ReactNode
  /** Per-surface enter and exit durations in milliseconds. */
  motion?: { enter?: number; exit?: number }
  children: (controls: FieldPopupPickerContent) => ReactNode
}

/**
 * The shared trigger-plus-popup composition for the picker modes of
 * `DateInput` and `TimeInput`: the trigger sits in the field's trailing
 * adornment, and the width query picks the `Popover` (at or above `md`) or the
 * bottom `Sheet` (below `md`) from `FieldPopup` over the shared
 * `useFieldPopup` state and focus-on-open effect. The active popup surface
 * owns host Back acquisition once. Focus returns to the trigger on dismissal;
 * the trigger guards disabled clicks and never submits a form.
 */
function FieldPopupPicker({
  slot,
  label,
  dialogLabel,
  disabled = false,
  focusSelector,
  icon,
  motion,
  children,
}: FieldPopupPickerProps) {
  const { overlayId, isOpen, setIsOpen, wide, overlayRef } = useFieldPopup({ focusSelector })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const trigger = (
    <FieldPopupTrigger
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
    <FieldPopup
      wide={wide}
      open={isOpen}
      onOpenChange={setIsOpen}
      overlayId={overlayId}
      overlayRef={overlayRef}
      label={dialogLabel}
      trigger={trigger}
      motion={motion}
    >
      {children({ close: () => setIsOpen(false) })}
    </FieldPopup>
  )
  if (wide) return overlay
  return (
    <>
      {trigger}
      {overlay}
    </>
  )
}

export { FieldPopup, FieldPopupPicker }
export type { FieldPopupPickerContent, FieldPopupPickerProps, FieldPopupProps }
