import type { ComponentProps, KeyboardEvent, Ref } from 'react'
import { useMemo, useRef } from 'react'

import { tv } from '../../lib/cn'

const calendarStripVariants = tv({
  base: 'flex gap-(--minis-gap-control-sm) overflow-x-auto',
})

const dayVariants = tv({
  base: 'inline-flex h-control-lg min-w-control-lg shrink-0 flex-col items-center justify-center rounded-control px-(--minis-padding-control-sm) text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1) font-(weight:--minis-font-weight-2) focus-visible:ring-2 focus-visible:ring-ring',
  variants: {
    selected: {
      true: 'bg-primary text-primary-foreground',
      false: 'bg-secondary text-foreground',
    },
  },
  defaultVariants: { selected: false },
})

type CalendarStripProps = Omit<ComponentProps<'div'>, 'onChange'> & {
  date: Date
  onChange: (date: Date) => void
  days?: number
  locale?: string
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value)
  else if (ref != null) ref.current = value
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

function CalendarStrip({
  date,
  onChange,
  days = 7,
  locale,
  className,
  ref,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onKeyDown,
  ...props
}: CalendarStripProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const swipeRef = useRef({ active: false, startX: 0, startScroll: 0, moved: false })
  const selected = startOfDay(date)
  const visibleDays = useMemo(() => {
    const count = Math.max(1, days)
    const lead = Math.floor((count - 1) / 2)
    return Array.from({ length: count }, (_, index) => addDays(selected, index - lead))
  }, [days, selected])

  return (
    <div
      ref={(node) => {
        scrollerRef.current = node
        assignRef(ref, node)
      }}
      data-slot="calendar-strip"
      tabIndex={0}
      className={calendarStripVariants({ className })}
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
        const node = scrollerRef.current
        if (node == null) return
        swipeRef.current = {
          active: true,
          startX: event.clientX,
          startScroll: node.scrollLeft,
          moved: false,
        }
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        const node = scrollerRef.current
        const swipe = swipeRef.current
        if (node == null || !swipe.active) return
        const delta = event.clientX - swipe.startX
        if (Math.abs(delta) < 4) return
        swipe.moved = true
        node.scrollLeft = swipe.startScroll - delta
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event)
        swipeRef.current.active = false
      }}
    >
      {visibleDays.map((day) => {
        const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(day)
        const dayOfMonth = new Intl.DateTimeFormat(locale, { day: 'numeric' }).format(day)
        const isSelected = sameDay(day, selected)
        return (
          <button
            key={`${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`}
            type="button"
            data-slot="calendar-strip-day"
            aria-pressed={isSelected}
            className={dayVariants({ selected: isSelected })}
            onClick={() => {
              if (swipeRef.current.moved) return
              onChange(day)
            }}
          >
            <span data-slot="calendar-strip-weekday">{weekday}</span>
            <span data-slot="calendar-strip-date">{dayOfMonth}</span>
          </button>
        )
      })}
    </div>
  )
}

export { CalendarStrip, calendarStripVariants }
export type { CalendarStripProps }
