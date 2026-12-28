import { useMergeRefs } from '@floating-ui/react'
import type { ComponentProps, KeyboardEvent, TouchEvent, UIEvent, WheelEvent } from 'react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { useToday } from '../../hooks/use-today'
import { addDays, calcDates, dayKey } from '../../lib/calendar-date'
import { buildPinIndex, pinColor, type Pin } from '../../lib/calendar-pins'
import { prefersReducedMotion } from '../../lib/reduced-motion'
import { animateScrollLeft, resolveStripAnimation } from '../../lib/scroll-animation'
import { defineVariants, tv } from '../../lib/cn'
import { useFieldControl, useFieldGroup } from './field-context'
import { Badge } from './badge'
import { Caption } from './caption'
import { Text } from './text'

const calendarStripRecipe = defineVariants({
  slots: {
    // The scroller padding keeps the outside-painted today and focus rings
    // (2px, focus adds a 2px offset) inside the scrollport instead of clipped
    // at the content and scroll edges, in both scroll modes.
    base: 'relative flex w-full gap-space-2 p-space-1',
    cell: 'flex min-w-0 shrink-0 flex-col items-center gap-space-1',
    day: 'inline-flex h-control-lg w-full min-w-0 flex-col items-center justify-center rounded-control focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    pin: 'flex h-2 items-center justify-center',
  },
  variants: {
    selected: {
      true: { day: 'border border-transparent bg-primary text-primary-foreground' },
      false: { day: 'border border-border bg-background text-foreground' },
    },
    today: {
      true: { day: 'ring-2 ring-ring' },
      false: {},
    },
    scroll: {
      true: { base: 'snap-x snap-mandatory scrollbar-none overflow-x-auto', cell: 'snap-center' },
      false: { base: 'justify-center overflow-x-hidden' },
    },
  },
  defaultVariants: { selected: false, today: false, scroll: true },
})

const calendarStripVariants = tv(calendarStripRecipe)

/**
 * A controlled horizontal date strip: exactly one selected day, a recycling
 * native-scroll window, and swipe-to-browse. `ArrowLeft`/`ArrowRight` move the
 * selection; swiping scrolls without committing. The value contract is
 * `Controller`-based: map `date={field.value}` and `onChange={field.onChange}`.
 */
type CalendarStripProps = Omit<ComponentProps<'div'>, 'onChange'> & {
  /** The selected day. */
  date: Date
  /** Called with the newly selected day on press or Arrow keys. */
  onChange: (date: Date) => void
  /** Visible day count, default 7. */
  days?: number
  /** BCP 47 locale for the weekday and day labels. */
  locale?: string
  /** One pin per local day. The last entry for a day wins. */
  pins?: Pin | readonly Pin[]
  /** Custom dot colors. Missing types fall back to default, then the kit color. */
  pinTypes?: Record<string, { color: string }>
  /**
   * Long recycling window when true (default); when false, exactly `days`
   * dates centered on the selected date, recentered on click, Arrow keys and
   * external `date` changes without horizontal scrolling.
   */
  scroll?: boolean
  /**
   * Smooth centering of the selected day on press, Arrow keys and external
   * `date` changes: omitted or `true` animates (360ms, `ease-in-out`), `false`
   * jumps, an object configures the duration in ms and a CSS easing string
   * (`ease-in-out`, `cubic-bezier(...)`; invalid easings fall back to
   * `ease-in-out`). A changed target keeps the current glide speed.
   * `prefers-reduced-motion` and the initial mount always center
   * instantly; user scrolling cancels a running animation. A glide suspends
   * native scroll snap until it finishes or is cancelled so every frame moves.
   */
  animation?: boolean | { duration?: number; easing?: string }
  /** The day that renders the today ring; defaults to the live current local day. */
  today?: Date
}

/** The horizontal date strip of the Forms group. */
function CalendarStrip(controlProps: CalendarStripProps) {
  const {
    date,
    onChange,
    days = 7,
    locale,
    pins,
    pinTypes,
    scroll = true,
    animation,
    today,
    className,
    ref,
    onKeyDown,
    onScroll,
    onPointerDown,
    onPointerMove,
    onWheel,
    onTouchStart,
    ...props
  } = useFieldControl(controlProps)
  const labelledBy = useFieldGroup(props)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const keyboardTarget = useRef<string | null>(null)
  const swipeRef = useRef({ moved: false, startX: 0 })
  const restoreRef = useRef<{ key: string; offset: number } | null>(null)
  const cancelAnimationRef = useRef<ReturnType<typeof animateScrollLeft> | null>(null)
  const animationTargetRef = useRef<number | null>(null)
  const animationScrollerRef = useRef<HTMLDivElement | null>(null)
  const mountedRef = useRef(false)
  const visible = Number.isFinite(days) ? Math.max(1, Math.trunc(days)) : 7
  const windowLength = scroll ? Math.max(31, visible * 7) : visible
  const selectedKey = dayKey(date)
  const todayDate = useToday(today)
  const todayKey = todayDate == null ? null : dayKey(todayDate)
  const animationConfig = useMemo(() => resolveStripAnimation(animation), [animation])
  const appliedRef = useRef({ visible, scroll })
  const [windowDates, setWindowDates] = useState(() => calcDates(date, windowLength))
  const pinsByDay = useMemo(() => buildPinIndex(pins), [pins])

  const selectedIndex = useMemo(
    () => windowDates.findIndex((day) => dayKey(day) === selectedKey),
    [windowDates, selectedKey],
  )

  /** Restore native scroll snapping on the scroller whose glide disabled it. */
  const restoreSnap = useCallback(() => {
    const scroller = animationScrollerRef.current
    animationScrollerRef.current = null
    if (scroller != null) scroller.style.scrollSnapType = ''
  }, [])

  /** Stop a running centering animation and leave the scroll where it is. */
  const stopAnimation = useCallback(() => {
    cancelAnimationRef.current?.cancel()
    cancelAnimationRef.current = null
    animationTargetRef.current = null
    restoreSnap()
  }, [restoreSnap])

  // A running animation never outlives the strip.
  useEffect(() => () => stopAnimation(), [stopAnimation])

  // Switching reduced motion on mid-flight finishes at the target instantly.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleChange = () => {
      if (!query.matches || cancelAnimationRef.current == null) return
      const target = animationTargetRef.current
      stopAnimation()
      if (target != null && scrollerRef.current != null) scrollerRef.current.scrollLeft = target
    }
    if (typeof query.addEventListener === 'function') query.addEventListener('change', handleChange)
    return () => {
      if (typeof query.removeEventListener === 'function') query.removeEventListener('change', handleChange)
    }
  }, [stopAnimation])

  useLayoutEffect(() => {
    const applied = appliedRef.current
    const resized = applied.visible !== visible || applied.scroll !== scroll
    appliedRef.current = { visible, scroll }
    // A scrolling window keeps its rendered cells stable while the selected
    // day is inside it and simply glides to that cell; it is rebuilt only
    // when the day left the window or the strip geometry changed. The fixed
    // window (`scroll={false}`) is always exactly `days` dates centered on the
    // selection, so any selection change recenters it. A rebuild cancels any
    // pending recycle restore because it replaces the window.
    const fixedCenter = windowDates[Math.floor(visible / 2)]
    const fixedCentered =
      windowDates.length === visible && fixedCenter !== undefined && dayKey(fixedCenter) === selectedKey
    if (!resized && (scroll ? selectedIndex >= 0 : fixedCentered)) return
    restoreRef.current = null
    setWindowDates(calcDates(date, windowLength))
  }, [date, scroll, selectedIndex, selectedKey, visible, windowDates, windowLength])

  /** Center the cell at `index`, animated per the strip animation or instantly. */
  const centerOn = useCallback(
    (index: number, animated: boolean) => {
      const scroller = scrollerRef.current
      if (scroller == null || !scroll) return
      const cell = scroller.children[index]
      if (!(cell instanceof HTMLElement)) return
      const left = Math.max(0, cell.offsetLeft - (scroller.clientWidth - cell.offsetWidth) / 2)
      if (animated && cancelAnimationRef.current != null) {
        if (animationTargetRef.current === left) return
        animationTargetRef.current = left
        cancelAnimationRef.current.retarget(left)
        return
      }
      stopAnimation()
      const instant =
        !animated || animationConfig == null || prefersReducedMotion() || Math.abs(left - scroller.scrollLeft) < 1
      if (instant) {
        scroller.scrollLeft = left
        return
      }
      // Mandatory CSS scroll snapping would snap every intermediate frame to a
      // cell and turn the glide into steps; suspend it for the programmatic
      // animation and restore the recipe class value when it finishes.
      scroller.style.scrollSnapType = 'none'
      animationScrollerRef.current = scroller
      animationTargetRef.current = left
      cancelAnimationRef.current = animateScrollLeft({
        element: scroller,
        to: left,
        duration: animationConfig.duration,
        easing: animationConfig.easing,
        onFinish: () => {
          cancelAnimationRef.current = null
          animationTargetRef.current = null
          restoreSnap()
        },
      })
    },
    [animationConfig, restoreSnap, scroll, stopAnimation],
  )

  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (scroller == null) return
    const index = windowDates.findIndex((day) => dayKey(day) === selectedKey)
    if (keyboardTarget.current === selectedKey && index >= 0) {
      keyboardTarget.current = null
      scroller.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({ preventScroll: true })
    }
    if (!scroll) {
      stopAnimation()
      scroller.scrollLeft = 0
      return
    }
    const restore = restoreRef.current
    if (restore != null) {
      restoreRef.current = null
      // The recycle restore pins the exact pre-rebuild offset; a running
      // animation would fight the written position, so it never survives it.
      stopAnimation()
      const cell = scroller.querySelector<HTMLElement>(`[data-day="${restore.key}"]`)
      if (cell != null) scroller.scrollLeft = Math.max(0, cell.offsetLeft - restore.offset)
      return
    }
    // An external date outside the window rebuilds the window in the layout
    // effect above; wait for the rebuilt cells so the glide starts once.
    if (index < 0) return
    // The initial mount centers instantly; presses, Arrow keys and external
    // `date` changes animate to the selected cell. Rebuilt cells (resize) are
    // centered too because the window dates are a dependency.
    const initial = !mountedRef.current
    mountedRef.current = true
    centerOn(index, !initial)
  }, [centerOn, scroll, selectedKey, stopAnimation, windowDates])

  function recycleIfNeeded() {
    if (!scroll) return
    const scroller = scrollerRef.current
    if (scroller == null || restoreRef.current) return
    const mid = scroller.scrollLeft + scroller.clientWidth / 2
    // Only the outer windows can trigger recycling. Avoid measuring every
    // cell on each scroll while the center is safely between them.
    const start = scroller.children[visible]
    const end = scroller.children[windowDates.length - 1 - visible]
    if (
      start instanceof HTMLElement &&
      end instanceof HTMLElement &&
      mid > start.offsetLeft + start.offsetWidth &&
      mid < end.offsetLeft
    )
      return

    const cells = scroller.querySelectorAll<HTMLElement>('[data-slot="calendar-strip-cell"]')
    let active = 0
    let best = Number.POSITIVE_INFINITY
    cells.forEach((cell, index) => {
      const center = cell.offsetLeft + cell.offsetWidth / 2
      const distance = Math.abs(center - mid)
      if (distance < best) {
        best = distance
        active = index
      }
    })
    if (active < visible || active > windowDates.length - 1 - visible) {
      const pivot = windowDates[active]
      const cell = cells[active]
      if (pivot == null || cell == null) return
      restoreRef.current = { key: dayKey(pivot), offset: cell.offsetLeft - scroller.scrollLeft }
      setWindowDates(calcDates(pivot, windowLength))
    }
  }

  const weekdayFormat = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: 'short' }), [locale])
  const dayFormat = useMemo(() => new Intl.DateTimeFormat(locale, { day: 'numeric' }), [locale])
  const slots = calendarStripVariants({ scroll })
  const cellBasis = `calc((100% - (var(--minis-space-2) * ${visible - 1})) / ${visible})`

  return (
    <div
      ref={useMergeRefs([scrollerRef, ref])}
      data-slot="calendar-strip"
      tabIndex={selectedIndex < 0 ? 0 : -1}
      className={slots.base({ className })}
      {...props}
      role={props.role ?? (labelledBy || props['aria-label'] ? 'group' : undefined)}
      aria-labelledby={labelledBy}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) keyboardTarget.current = null
        props.onBlur?.(event)
      }}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')) return
        event.preventDefault()
        const next = addDays(date, event.key === 'ArrowRight' ? 1 : -1)
        keyboardTarget.current = dayKey(next)
        onChange(next)
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        // User scroll intent wins over a running centering animation.
        stopAnimation()
        swipeRef.current = { moved: false, startX: event.clientX }
      }}
      onTouchStart={(event: TouchEvent<HTMLDivElement>) => {
        onTouchStart?.(event)
        stopAnimation()
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        // Hover moves carry no pressed button and never count as a swipe.
        if (event.buttons === 0) return
        if (Math.abs(event.clientX - swipeRef.current.startX) >= 4) swipeRef.current.moved = true
      }}
      onWheel={(event: WheelEvent<HTMLDivElement>) => {
        onWheel?.(event)
        stopAnimation()
      }}
      onScroll={(event: UIEvent<HTMLDivElement>) => {
        onScroll?.(event)
        recycleIfNeeded()
      }}
    >
      {windowDates.map((day, index) => {
        const key = dayKey(day)
        const isSelected = index === selectedIndex
        const pinType = pinsByDay.get(key)
        const isPinned = pinType !== undefined
        const color = isPinned ? pinColor(pinTypes, pinType) : undefined
        const isToday = todayKey != null && key === todayKey
        const daySlots = calendarStripVariants({ selected: isSelected, today: isToday, scroll })
        return (
          <div
            key={key}
            data-slot="calendar-strip-cell"
            data-day={key}
            className={daySlots.cell()}
            style={{ flexBasis: cellBasis, width: cellBasis }}
          >
            <button
              type="button"
              data-slot="calendar-strip-day"
              tabIndex={isSelected ? 0 : -1}
              aria-pressed={isSelected}
              data-pinned={isPinned ? 'true' : undefined}
              data-today={isToday ? 'true' : undefined}
              className={daySlots.day()}
              onClick={(event) => {
                // A keyboard-activated click carries `detail: 0` and is never
                // treated as the end of a swipe.
                if (event.detail > 0 && swipeRef.current.moved) return
                keyboardTarget.current = null
                onChange(day)
                centerOn(index, true)
              }}
            >
              <span data-slot="calendar-strip-weekday">
                <Caption>{weekdayFormat.format(day)}</Caption>
              </span>
              <span data-slot="calendar-strip-date">
                <Text weight="2">{dayFormat.format(day)}</Text>
              </span>
            </button>
            <span data-slot="calendar-strip-pin" className={daySlots.pin()}>
              {isPinned ? <Badge type="dot" size="sm" style={color ? { backgroundColor: color } : undefined} /> : null}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export { CalendarStrip, calendarStripVariants }
export type { CalendarStripProps }
