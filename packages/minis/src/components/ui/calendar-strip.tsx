import { useMergeRefs } from '@floating-ui/react'
import type { ComponentProps, KeyboardEvent, UIEvent } from 'react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { Badge } from './badge'
import { Caption } from './caption'
import { Text } from './text'

const calendarStripRecipe = defineVariants({
  slots: {
    base: 'relative flex w-full gap-space-2',
    cell: 'flex shrink-0 flex-col items-center gap-space-1',
    day: 'inline-flex h-control-lg w-full min-w-control-lg flex-col items-center justify-center rounded-control px-space-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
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
  /** Days that render a dot under the cell. */
  pins?: Date[]
  /** Long scrolling window when true (default), exactly `days` dates when false. */
  scroll?: boolean
  /** The day that renders the today ring; defaults to the current date. */
  today?: Date
}

function startOfDay(value: Date) {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate())
}

function addDays(value: Date, amount: number) {
  const next = startOfDay(value)
  next.setDate(next.getDate() + amount)
  return next
}

function sameDay(left: Date, right: Date) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  )
}

function windowLength(days: number) {
  return Math.max(31, days * 7)
}

function calcDates(pivot: Date, days: number) {
  const length = windowLength(days)
  const mid = Math.floor(length / 2)
  return Array.from({ length }, (_, index) => addDays(pivot, index - mid))
}

function calcFixedDates(pivot: Date, days: number) {
  const mid = Math.floor(days / 2)
  return Array.from({ length: days }, (_, index) => addDays(pivot, index - mid))
}

function dayKey(value: Date) {
  return `${value.getFullYear()}-${value.getMonth()}-${value.getDate()}`
}

function selectedIndex(dates: Date[], value: Date) {
  const index = dates.findIndex((day) => sameDay(day, value))
  return index >= 0 ? index : Math.floor(dates.length / 2)
}

/** The horizontal date strip of the Forms group. */
function CalendarStrip({
  date,
  onChange,
  days = 7,
  locale,
  pins,
  scroll = true,
  today,
  className,
  ref,
  onKeyDown,
  onScroll,
  onPointerDown,
  onPointerMove,
  ...props
}: CalendarStripProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const swipeRef = useRef({ moved: false, startX: 0 })
  const recyclingRef = useRef(false)
  const restoreRef = useRef<{ key: string; offset: number } | null>(null)
  const visible = Math.max(1, days)
  const selected = startOfDay(date)
  const selectedKey = dayKey(selected)
  const [fallbackToday] = useState(() => startOfDay(new Date()))
  const todayDate = startOfDay(today ?? fallbackToday)
  const appliedRef = useRef({ key: selectedKey, visible, scroll })
  const [windowDates, setWindowDates] = useState(() =>
    scroll ? calcDates(selected, visible) : calcFixedDates(selected, visible),
  )
  const pinKeys = useMemo(() => new Set((pins ?? []).map((pin) => dayKey(startOfDay(pin)))), [pins])
  // A stable index for the centering effect: it changes only when the selected
  // day or the window really changes, so parent re-renders keep the scroll.
  const selectedCellIndex = selectedIndex(windowDates, selected)

  function centerIndex(index: number) {
    const scroller = scrollerRef.current
    const cell = scroller?.querySelectorAll<HTMLElement>('[data-slot="calendar-strip-cell"]')[index]
    if (scroller == null || cell == null) return
    const left = cell.offsetLeft - (scroller.clientWidth - cell.offsetWidth) / 2
    scroller.scrollLeft = Math.max(0, left)
  }

  useEffect(() => {
    const applied = appliedRef.current
    if (applied.key === selectedKey && applied.visible === visible && applied.scroll === scroll) return
    appliedRef.current = { key: selectedKey, visible, scroll }
    restoreRef.current = null
    recyclingRef.current = false
    setWindowDates(scroll ? calcDates(selected, visible) : calcFixedDates(selected, visible))
  }, [selected, selectedKey, visible, scroll])

  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (scroller == null) return
    if (!scroll) {
      scroller.scrollLeft = 0
      return
    }
    const restore = restoreRef.current
    if (restore != null) {
      restoreRef.current = null
      const cells = scroller.querySelectorAll<HTMLElement>('[data-slot="calendar-strip-cell"]')
      const cell = [...cells].find((entry) => entry.dataset.day === restore.key)
      if (cell != null) scroller.scrollLeft = Math.max(0, cell.offsetLeft - restore.offset)
      recyclingRef.current = false
      return
    }
    if (recyclingRef.current) return
    const selectedDay = windowDates[selectedCellIndex]
    if (selectedDay == null) return
    const cell = [...scroller.querySelectorAll<HTMLElement>('[data-slot="calendar-strip-cell"]')].find(
      (entry) => entry.dataset.day === dayKey(selectedDay),
    )
    if (cell == null) return
    const left = cell.offsetLeft - (scroller.clientWidth - cell.offsetWidth) / 2
    scroller.scrollLeft = Math.max(0, left)
  }, [scroll, selectedCellIndex, windowDates])

  function recycleIfNeeded() {
    if (!scroll) return
    const scroller = scrollerRef.current
    if (scroller == null || recyclingRef.current) return
    const cells = scroller.querySelectorAll<HTMLElement>('[data-slot="calendar-strip-cell"]')
    if (cells.length === 0) return
    const mid = scroller.scrollLeft + scroller.clientWidth / 2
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
      recyclingRef.current = true
      restoreRef.current = { key: dayKey(pivot), offset: cell.offsetLeft - scroller.scrollLeft }
      setWindowDates(calcDates(pivot, visible))
    }
  }

  const slots = calendarStripVariants({ scroll })
  const cellBasis = `calc((100% - (var(--minis-space-2) * ${visible - 1})) / ${visible})`

  return (
    <div
      ref={useMergeRefs([scrollerRef, ref])}
      data-slot="calendar-strip"
      tabIndex={0}
      className={slots.base({ className })}
      {...props}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event)
        if (event.key === 'ArrowRight') {
          event.preventDefault()
          onChange(addDays(selected, 1))
        }
        if (event.key === 'ArrowLeft') {
          event.preventDefault()
          onChange(addDays(selected, -1))
        }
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
      {windowDates.map((day) => {
        const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(day)
        const dayOfMonth = new Intl.DateTimeFormat(locale, { day: 'numeric' }).format(day)
        const isSelected = sameDay(day, selected)
        const isPinned = pinKeys.has(dayKey(day))
        const isToday = sameDay(day, todayDate)
        const daySlots = calendarStripVariants({ selected: isSelected, today: isToday, scroll })
        return (
          <div
            key={dayKey(day)}
            data-slot="calendar-strip-cell"
            data-day={dayKey(day)}
            className={daySlots.cell()}
            style={{ flexBasis: cellBasis, width: cellBasis }}
          >
            <button
              type="button"
              data-slot="calendar-strip-day"
              aria-pressed={isSelected}
              data-pinned={isPinned ? 'true' : undefined}
              data-today={isToday ? 'true' : undefined}
              className={daySlots.day()}
              onClick={(event) => {
                // A keyboard-activated click carries `detail: 0` and is never
                // treated as the end of a swipe.
                if (event.detail > 0 && swipeRef.current.moved) return
                onChange(day)
                const index = windowDates.findIndex((entry) => sameDay(entry, day))
                if (index >= 0) centerIndex(index)
              }}
            >
              <span data-slot="calendar-strip-weekday">
                <Caption>{weekday}</Caption>
              </span>
              <span data-slot="calendar-strip-date">
                <Text weight="2">{dayOfMonth}</Text>
              </span>
            </button>
            <span data-slot="calendar-strip-pin" className={daySlots.pin()}>
              {isPinned ? <Badge type="dot" size="sm" /> : null}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export { CalendarStrip, calendarStripVariants }
export type { CalendarStripProps }
