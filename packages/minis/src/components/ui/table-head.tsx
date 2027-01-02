import { useMergeRefs } from '@floating-ui/react'
import type { ComponentProps, FocusEvent, ReactElement, ReactNode } from 'react'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'

import { useFieldPopup } from '../../hooks/use-field-popup'
import { cn, tv } from '../../lib/cn'
import { DEFAULT_LABELS, formatFilterLabel } from '../../lib/labels'
import { Button } from './button'
import { FieldPopup } from './field-popup'
import { CheckIcon } from './icons'

const tableHeadVariants = tv({
  base: 'border-b border-border p-space-3 text-start align-middle font-weight-2',
})

type SortDirection = 'asc' | 'desc'

function nextSortDirection(direction: SortDirection | undefined): SortDirection | undefined {
  if (direction === 'asc') return 'desc'
  if (direction === 'desc') return undefined
  return 'asc'
}

function FilterGlyph() {
  return (
    <svg
      aria-hidden="true"
      data-slot="table-filter-glyph"
      viewBox="0 0 16 16"
      className="size-icon-sm shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d="M2.5 4.5h11M4.5 8h7M6.5 11.5h3" />
    </svg>
  )
}

function isUsableControl(element: HTMLElement) {
  return !element.matches(':disabled') && element.getAttribute('aria-disabled') !== 'true'
}

function findNamedFocusableRegion(element: HTMLElement): HTMLElement | null {
  let current = element.parentElement
  while (current != null) {
    const tabIndex = current.getAttribute('tabindex')
    const named = current.hasAttribute('aria-label') || current.hasAttribute('aria-labelledby')
    if (tabIndex != null && Number(tabIndex) >= 0 && named) return current
    current = current.parentElement
  }
  return null
}

function isUsableFocusRegion(element: HTMLElement): boolean {
  const tabIndex = element.getAttribute('tabindex')
  const named = element.hasAttribute('aria-label') || element.hasAttribute('aria-labelledby')
  return (
    element.isConnected &&
    tabIndex != null &&
    Number(tabIndex) >= 0 &&
    named &&
    !element.matches(':disabled') &&
    element.getAttribute('aria-disabled') !== 'true' &&
    element.closest('[inert]') == null
  )
}

type FilterCloseCause = 'none' | 'focus-out' | 'outside-inert' | 'outside-focusable'

function focusableOutsideTarget(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null
  const element = target.closest<HTMLElement>(
    'button, a[href], input, select, textarea, summary, [tabindex], [contenteditable="true"]',
  )
  if (element == null || element.matches(':disabled')) return null
  return element
}

/**
 * A native `th` that owns a controlled sort button and/or a filter dialog
 * trigger. Sort only, filter only, combined and passive headers share one
 * native header cell; the caller owns sorting and filter state.
 */
type TableHeadProps = ComponentProps<'th'> & {
  /** Per-surface enter and exit durations in milliseconds. */
  motion?: { enter?: number; exit?: number }
  /** Current sort direction for this column; omit when unsorted. */
  sortDirection?: SortDirection
  /**
   * Renders the full-height sort button and calls back with the next direction
   * (none → ascending → descending → none). Callers replace the previous
   * sorted column.
   */
  onSort?: (next: SortDirection | undefined) => void
  /** Disables both header controls and closes an open filter without clearing state. */
  disabled?: boolean
  /**
   * Renders the filter trigger and a responsive filter dialog (Popover at wide
   * widths, Sheet below 48rem). Controls update caller state live; Clear
   * resets only this column and closing does not roll edits back.
   */
  filter?: {
    /** Column name used for the `Filter {label}` trigger name, heading and description. */
    label: string
    /** Active state adds the visible check, hidden description and `data-active`. */
    active: boolean
    /** Filter editor controls. */
    children: ReactNode
    /** Clears only this column's filter. */
    onClear: () => void
  }
  /** Accessible and visible filter action labels. */
  labels?: {
    getFilterLabel?: (label: string) => string
    clear?: string
    done?: string
    filterActive?: string
  }
}

function TableHead({
  children,
  scope = 'col',
  sortDirection,
  onSort,
  disabled = false,
  filter,
  motion,
  labels,
  className,
  ref,
  onFocusCapture,
  onBlurCapture,
  'aria-sort': ariaSort,
  ...props
}: TableHeadProps) {
  const hasSort = onSort != null
  const hasFilter = filter != null
  const interactive = hasSort || hasFilter
  const headRef = useRef<HTMLTableCellElement>(null)
  const mergedRef = useMergeRefs([headRef, ref])
  const filterTriggerRef = useRef<HTMLButtonElement>(null)
  const clearRef = useRef<HTMLButtonElement>(null)
  const doneRef = useRef<HTMLButtonElement>(null)
  const closeCauseRef = useRef<FilterCloseCause>('none')
  const outsideTargetRef = useRef<HTMLElement | null>(null)
  const triggerPointerRef = useRef(false)
  const focusWithinHeaderRef = useRef(false)
  const filterId = useId()
  const activeDescriptionId = `${filterId}-active`
  const [clearTick, setClearTick] = useState(0)
  const { overlayId, isOpen, setIsOpen, wide, overlayRef } = useFieldPopup({
    focusSelector: '[data-slot="table-filter-done"]',
    focusOnOpen: false,
  })
  const editorOpen = hasFilter && !disabled && isOpen
  const filterLabel = filter == null ? '' : (labels?.getFilterLabel?.(filter.label) ?? formatFilterLabel(filter.label))
  const clearLabel = labels?.clear ?? DEFAULT_LABELS.clear
  const doneLabel = labels?.done ?? DEFAULT_LABELS.done
  const filterActiveLabel = labels?.filterActive ?? DEFAULT_LABELS.filterActive

  // Keep the nearest recovery region and overlay nodes across physical column
  // removal; portal cleanup can move focus to body before this cleanup reads it.
  useLayoutEffect(() => {
    if (!editorOpen) return undefined
    const head = headRef.current
    if (head == null || !head.isConnected) return undefined
    const ownerDocument = head.ownerDocument
    const overlay = overlayRef.current ?? ownerDocument.getElementById(overlayId)
    const focusRegion = findNamedFocusableRegion(head)
    const activeWhenOpened = ownerDocument.activeElement
    focusWithinHeaderRef.current =
      activeWhenOpened != null && (head.contains(activeWhenOpened) || (overlay?.contains(activeWhenOpened) ?? false))

    return () => {
      const activeDuringCleanup = ownerDocument.activeElement
      const focusWasInside =
        focusWithinHeaderRef.current ||
        (activeDuringCleanup != null &&
          (head.contains(activeDuringCleanup) || (overlay?.contains(activeDuringCleanup) ?? false)))
      if (!focusWasInside) return

      queueMicrotask(() => {
        if (head.isConnected || focusRegion == null || !isUsableFocusRegion(focusRegion)) return
        const activeAfterCommit = ownerDocument.activeElement
        const validDestination =
          activeAfterCommit != null &&
          activeAfterCommit.isConnected &&
          activeAfterCommit !== ownerDocument.body &&
          activeAfterCommit !== ownerDocument.documentElement &&
          !head.contains(activeAfterCommit) &&
          !(overlay?.contains(activeAfterCommit) ?? false)
        if (validDestination) return
        focusRegion.focus({ preventScroll: true })
      })
    }
  }, [editorOpen, overlayId, overlayRef])

  // Disabling the header or removing its filter closes an open editor without
  // clearing the caller's filter state.
  useEffect(() => {
    if (isOpen && (disabled || !hasFilter)) setIsOpen(false)
  }, [disabled, hasFilter, isOpen, setIsOpen])

  // Capture the outside pointer target before the overlay's dismiss handler
  // runs so inert presses can restore the trigger while focusable presses
  // preserve their destination.
  useEffect(() => {
    if (!editorOpen) return undefined
    function handlePointerDown(event: PointerEvent) {
      triggerPointerRef.current = false
      const target = event.target
      if (!(target instanceof Node)) return
      const overlay = overlayRef.current ?? document.getElementById(overlayId)
      if (overlay != null && overlay.contains(target)) return
      const trigger = filterTriggerRef.current
      if (trigger != null && (target === trigger || trigger.contains(target))) {
        triggerPointerRef.current = true
        return
      }
      const focusable = focusableOutsideTarget(target)
      outsideTargetRef.current = focusable
      closeCauseRef.current = focusable != null ? 'outside-focusable' : 'outside-inert'
    }
    document.addEventListener('pointerdown', handlePointerDown, true)
    return () => document.removeEventListener('pointerdown', handlePointerDown, true)
  }, [editorOpen, overlayId, overlayRef])

  // Restore focus after an accepted close. Keyboard focus-out and focusable
  // outside presses preserve their destination; inert outside presses, done,
  // Escape, trigger toggles, disabled and removed-filter closes restore the
  // trigger (then the surviving header or named focusable scroll region).
  const wasEditorOpenRef = useRef(false)
  useEffect(() => {
    const wasOpen = wasEditorOpenRef.current
    wasEditorOpenRef.current = editorOpen
    if (!wasOpen || editorOpen) return
    const cause = closeCauseRef.current
    closeCauseRef.current = 'none'
    const outsideTarget = outsideTargetRef.current
    outsideTargetRef.current = null
    const active = document.activeElement
    const activeElement = active instanceof HTMLElement ? active : null
    const overlay = overlayRef.current ?? document.getElementById(overlayId)
    const insideOverlay = activeElement != null && overlay != null && overlay.contains(activeElement)
    const validOutside =
      activeElement != null &&
      activeElement.isConnected &&
      activeElement !== document.body &&
      activeElement !== document.documentElement &&
      !insideOverlay
    if (cause === 'focus-out' && validOutside) return
    if (
      cause === 'outside-focusable' &&
      outsideTarget != null &&
      outsideTarget.isConnected &&
      isUsableControl(outsideTarget)
    ) {
      if (document.activeElement !== outsideTarget) outsideTarget.focus({ preventScroll: true })
      return
    }

    const trigger = filterTriggerRef.current
    if (trigger != null && trigger.isConnected && !trigger.disabled) {
      trigger.focus({ preventScroll: true })
      return
    }
    const head = headRef.current
    if (head != null && head.isConnected) {
      head.tabIndex = -1
      head.focus({ preventScroll: true })
    }
  }, [editorOpen, overlayId, overlayRef])

  // After Clear commits, keep focus on a usable control inside the dialog,
  // else move it to the persistent Done action, then the dialog surface.
  useEffect(() => {
    if (clearTick === 0) return
    const overlay = overlayRef.current ?? document.getElementById(overlayId)
    if (overlay == null) return
    const active = document.activeElement
    if (active instanceof HTMLElement && overlay.contains(active) && isUsableControl(active)) return
    const done = overlay.querySelector<HTMLButtonElement>('[data-slot="table-filter-done"]')
    if (done != null && !done.disabled) {
      done.focus({ preventScroll: true })
      return
    }
    if (!overlay.hasAttribute('tabindex')) overlay.setAttribute('tabindex', '-1')
    overlay.focus({ preventScroll: true })
  }, [clearTick, overlayId, overlayRef])

  const resolvedAriaSort = hasSort
    ? sortDirection === 'asc'
      ? ('ascending' as const)
      : sortDirection === 'desc'
        ? ('descending' as const)
        : undefined
    : interactive
      ? undefined
      : ariaSort

  function handleClear() {
    if (filter == null) return
    // Move focus off the Clear button before it disappears so the dialog does
    // not receive a focus-out while its focused control unmounts.
    if (clearRef.current != null && document.activeElement === clearRef.current) {
      const done = doneRef.current
      if (done != null && !done.disabled) done.focus({ preventScroll: true })
    }
    filter.onClear()
    setClearTick((tick) => tick + 1)
  }

  function handleHeadFocusCapture(event: FocusEvent<HTMLTableCellElement>) {
    focusWithinHeaderRef.current = true
    onFocusCapture?.(event)
  }

  function handleHeadBlurCapture(event: FocusEvent<HTMLTableCellElement>) {
    const next = event.relatedTarget
    const ownerDocument = headRef.current?.ownerDocument ?? document
    if (
      next instanceof Node &&
      next.isConnected &&
      next !== ownerDocument.body &&
      next !== ownerDocument.documentElement
    ) {
      const head = headRef.current
      const overlay = overlayRef.current ?? ownerDocument.getElementById(overlayId)
      focusWithinHeaderRef.current = (head?.contains(next) ?? false) || (overlay?.contains(next) ?? false)
    }
    onBlurCapture?.(event)
  }

  const sortButton =
    onSort == null ? null : (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        data-slot="table-sort"
        disabled={disabled}
        onClick={() => onSort(nextSortDirection(sortDirection))}
        after={
          <span aria-hidden="true" data-slot="table-sort-indicator" className="text-muted-foreground">
            {sortDirection === 'asc' ? '↑' : sortDirection === 'desc' ? '↓' : '↕'}
          </span>
        }
        className="min-h-control-lg min-w-0 flex-1 justify-between gap-space-2 rounded-none px-space-3 py-space-3 text-start text-size-body leading-text font-weight-2"
      >
        {children}
      </Button>
    )

  const filterTrigger =
    filter == null ? null : (
      <Button
        ref={filterTriggerRef}
        type="button"
        variant="ghost"
        size="sm"
        data-slot="table-filter-trigger"
        data-active={filter.active ? 'true' : undefined}
        aria-label={filterLabel}
        aria-haspopup="dialog"
        aria-expanded={editorOpen}
        aria-controls={editorOpen ? overlayId : undefined}
        aria-describedby={filter.active ? activeDescriptionId : undefined}
        disabled={disabled}
        className={cn('mr-space-1 shrink-0', filter.active && 'text-primary')}
        onClick={(event) => {
          triggerPointerRef.current = false
          if (event.defaultPrevented || disabled) return
          // At wide widths the FieldPopup Popover owns the click toggle.
          if (wide) return
          if (!editorOpen) filterTriggerRef.current?.focus({ preventScroll: true })
          setIsOpen(!isOpen)
        }}
      >
        <FilterGlyph />
        {filter.active ? <CheckIcon className="ml-space-1 size-icon-sm" /> : null}
      </Button>
    )

  function handleEditorBlur(event: FocusEvent<HTMLDivElement>) {
    if (!wide) return
    const next = event.relatedTarget
    if (!(next instanceof Node)) return
    const overlay = overlayRef.current ?? document.getElementById(overlayId)
    if (overlay != null && overlay.contains(next)) return
    // A pointer press on the trigger focuses it before its click toggles the
    // popover; closing here would let the click reopen it immediately.
    if (next === filterTriggerRef.current && triggerPointerRef.current) return
    closeCauseRef.current = 'focus-out'
    setIsOpen(false)
  }

  const filterEditor =
    filter == null ? null : (
      <div data-slot="table-filter-editor" className="flex flex-col gap-space-3" onBlur={handleEditorBlur}>
        {wide ? (
          <div data-slot="table-filter-heading" className="text-size-subheadline-2 leading-subheadline-2 font-weight-2">
            {filterLabel}
          </div>
        ) : null}
        <div data-slot="table-filter-content" className="flex flex-col gap-space-2">
          {filter.children}
        </div>
        <div data-slot="table-filter-footer" className="flex justify-end gap-space-2">
          {filter.active ? (
            <Button
              ref={clearRef}
              type="button"
              variant="secondary"
              size="sm"
              data-slot="table-filter-clear"
              onClick={handleClear}
            >
              {clearLabel}
            </Button>
          ) : null}
          <Button
            ref={doneRef}
            type="button"
            variant="primary"
            size="sm"
            data-slot="table-filter-done"
            onClick={() => setIsOpen(false)}
          >
            {doneLabel}
          </Button>
        </div>
      </div>
    )

  const filterOverlay =
    filter == null ? null : wide ? (
      <FieldPopup
        wide
        open={editorOpen}
        onOpenChange={setIsOpen}
        overlayId={overlayId}
        overlayRef={overlayRef}
        label={filterLabel}
        trigger={filterTrigger as ReactElement}
        motion={motion}
      >
        {filterEditor}
      </FieldPopup>
    ) : (
      <>
        {filterTrigger}
        <FieldPopup
          wide={false}
          open={editorOpen}
          onOpenChange={setIsOpen}
          overlayId={overlayId}
          overlayRef={overlayRef}
          label={filterLabel}
          trigger={filterTrigger as ReactElement}
          motion={motion}
        >
          {filterEditor}
        </FieldPopup>
      </>
    )

  return (
    <th
      ref={mergedRef}
      onFocusCapture={handleHeadFocusCapture}
      onBlurCapture={handleHeadBlurCapture}
      scope={scope}
      data-slot="table-head"
      aria-sort={resolvedAriaSort}
      className={tableHeadVariants({ className: interactive ? cn('p-0', className) : className })}
      {...props}
    >
      {interactive ? (
        <span data-slot="table-head-layout" className="flex min-h-control-lg w-full items-center gap-space-1">
          {hasSort ? (
            sortButton
          ) : (
            <span data-slot="table-head-title" className="min-w-0 flex-1 px-space-3 py-space-3 text-start">
              {children}
            </span>
          )}
          {filterOverlay}
          {filter?.active ? (
            <span id={activeDescriptionId} className="sr-only">
              {filterActiveLabel}
            </span>
          ) : null}
        </span>
      ) : (
        children
      )}
    </th>
  )
}

export { TableHead, tableHeadVariants }
export type { SortDirection, TableHeadProps }
