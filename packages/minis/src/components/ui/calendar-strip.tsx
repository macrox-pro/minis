import { useMergeRefs } from '@floating-ui/react'
import type { ComponentProps, KeyboardEvent, UIEvent } from 'react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { addDays, dayKey } from '../../lib/calendar-date'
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

type Pin = Date | { date: Date; type?: string }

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
  /** Long scrolling window when true (default), exactly `days` dates when false. */
  scroll?: boolean
  /** The day that renders the today ring; defaults to the current date. */
  today?: Date
}

function calcDates(pivot: Date, length: number) {
  const mid = Math.floor(length / 2)
  return Array.from({ length }, (_, index) => addDays(pivot, index - mid))
}

function centerIndex(scroller: HTMLDivElement | null, index: number) {
  const cell = scroller?.children[index]
  if (!scroller || !(cell instanceof HTMLElement)) return
  const left = cell.offsetLeft - (scroller.clientWidth - cell.offsetWidth) / 2
  scroller.scrollLeft = Math.max(0, left)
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
    today,
    className,
    ref,
    onKeyDown,
    onScroll,
    onPointerDown,
    onPointerMove,
    ...props
  } = useFieldControl(controlProps)
  const labelledBy = useFieldGroup(props)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const keyboardTarget = useRef<string | null>(null)
  const swipeRef = useRef({ moved: false, startX: 0 })
  const restoreRef = useRef<{ key: string; offset: number } | null>(null)
  const visible = Number.isFinite(days) ? Math.max(1, Math.trunc(days)) : 7
  const windowLength = scroll ? Math.max(31, visible * 7) : visible
  const selectedKey = dayKey(date)
  const [fallbackToday] = useState(() => new Date())
  const todayKey = dayKey(today ?? fallbackToday)
  const appliedRef = useRef({ key: selectedKey, visible, scroll })
  const [windowDates, setWindowDates] = useState(() => calcDates(date, windowLength))
  const pinsByDay = useMemo(() => {
    const byDay = new Map<string, string>()
    if (pins) {
      const entries: readonly Pin[] = Array.isArray(pins) ? pins : [pins]
      for (const pin of entries) {
        const { date: day, type = 'default' } = pin instanceof Date ? { date: pin } : pin
        byDay.set(dayKey(day), type)
      }
    }
    return byDay
  }, [pins])

  useEffect(() => {
    const applied = appliedRef.current
    if (applied.key === selectedKey && applied.visible === visible && applied.scroll === scroll) return
    appliedRef.current = { key: selectedKey, visible, scroll }
    restoreRef.current = null
    setWindowDates(calcDates(date, windowLength))
  }, [date, selectedKey, visible, scroll, windowLength])

  const selectedIndex = useMemo(
    () => windowDates.findIndex((day) => dayKey(day) === selectedKey),
    [windowDates, selectedKey],
  )
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (scroller == null) return
    if (keyboardTarget.current === selectedKey && selectedIndex >= 0) {
      keyboardTarget.current = null
      scroller.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({ preventScroll: true })
    }
    if (!scroll) {
      scroller.scrollLeft = 0
      return
    }
    const restore = restoreRef.current
    if (restore != null) {
      restoreRef.current = null
      const cell = scroller.querySelector<HTMLElement>(`[data-day="${restore.key}"]`)
      if (cell != null) scroller.scrollLeft = Math.max(0, cell.offsetLeft - restore.offset)
      return
    }
    centerIndex(scroller, selectedIndex >= 0 ? selectedIndex : Math.floor(windowDates.length / 2))
  }, [scroll, selectedIndex, selectedKey, windowDates])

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
        swipeRef.current = { moved: false, startX: event.clientX }
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        // Hover moves carry no pressed button and never count as a swipe.
        if (event.buttons === 0) return
        if (Math.abs(event.clientX - swipeRef.current.startX) >= 4) swipeRef.current.moved = true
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
        const color = isPinned ? (pinTypes?.[pinType]?.color ?? pinTypes?.default?.color) : undefined
        const isToday = key === todayKey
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
                centerIndex(scrollerRef.current, index)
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
