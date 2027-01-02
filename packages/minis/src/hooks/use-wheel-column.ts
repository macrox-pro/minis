import type { KeyboardEvent, PointerEvent, RefObject, UIEvent } from 'react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { prefersReducedMotion } from '../lib/reduced-motion'
import { DEFAULT_TIMING, normalizeTimingMs } from '../lib/timing'
import { nextWheelIndex, wheelIndexForScrollTop, wheelRowHeight, wheelScrollTopForIndex } from '../lib/time-picker'

type ProgrammaticScrollRef = { current: number | null }

/** Center the option at `index`; smooth unless reduced motion or the first paint. */
function scrollColumnToIndex(
  scroller: HTMLDivElement,
  index: number,
  animated: boolean,
  programmaticScrollRef: ProgrammaticScrollRef,
) {
  const rowHeight = wheelRowHeight(scroller.clientHeight)
  const top = wheelScrollTopForIndex(index, rowHeight)
  if (Math.abs(scroller.scrollTop - top) < 0.5) return
  programmaticScrollRef.current = top
  if (animated && !prefersReducedMotion() && typeof scroller.scrollTo === 'function') {
    scroller.scrollTo({ top, behavior: 'smooth' })
  } else {
    scroller.scrollTop = top
  }
}

type UseWheelColumnOptions = {
  /** Options rendered in this column (hours 00-23 or step minutes). */
  optionCount: number
  /** Index of the committed value's option, or `0` for the `00` placeholder. */
  activeIndex: number
  /** Blocks selection, keyboard handling and drag. */
  disabled: boolean
  /** Quiet fallback for hosts without native scrollend; zero commits immediately. */
  scrollEndDelay?: number
  /** Emits a centered/activated option index; callers ignore unchanged values. */
  onCommitIndex: (index: number) => void
}

type FocusState = {
  /** The external active index the focus state was derived from. */
  activeIndex: number
  /** The roving tab stop/focused option index. */
  index: number
}

function clampIndex(index: number, count: number): number {
  if (count <= 0) return 0
  return Math.min(count - 1, Math.max(0, index))
}

/**
 * Scroll, settle and keyboard state of one time-wheel column. The column is a
 * three-row scroll-snap listbox: touch/wheel and mouse drag scroll it natively,
 * the native `scrollend` event commits the snapped row once, and a quiet timer
 * runs only on hosts without Element `scrollend`. The keyboard is a
 * single-select listbox where arrows/Home/End/PageUp/PageDown move, center and
 * commit the active option immediately; Enter/Space commits the focused option
 * too. Programmatic centering (mount, external value changes, keyboard moves)
 * never double-commits through a settle.
 */
function useWheelColumn({ optionCount, activeIndex, disabled, onCommitIndex, scrollEndDelay }: UseWheelColumnOptions) {
  const scrollerRef: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement>(null)
  const [focusState, setFocusState] = useState<FocusState>({ activeIndex, index: activeIndex })
  const programmaticScrollRef = useRef<number | null>(null)
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dragRef = useRef<{ pointerId: number; startY: number; startTop: number; captured: boolean } | null>(null)
  const draggedRef = useRef(false)
  const mountedRef = useRef(false)
  const commitRef = useRef(onCommitIndex)
  const disabledRef = useRef(disabled)
  const activeIndexRef = useRef(activeIndex)
  const settleDelay = normalizeTimingMs(scrollEndDelay, DEFAULT_TIMING.timePicker.scrollEndDelay)
  const previousSettleDelayRef = useRef(settleDelay)

  useLayoutEffect(() => {
    commitRef.current = onCommitIndex
    disabledRef.current = disabled
    activeIndexRef.current = activeIndex
  })

  // External value changes move the roving tab stop to the new selection; the
  // reset happens during render instead of an extra state-sync effect.
  let focusedIndex = clampIndex(focusState.index, optionCount)
  if (focusState.activeIndex !== activeIndex) {
    focusedIndex = clampIndex(activeIndex, optionCount)
    setFocusState({ activeIndex, index: focusedIndex })
  }

  const clearFallback = useCallback(() => {
    if (fallbackTimerRef.current == null) return
    clearTimeout(fallbackTimerRef.current)
    fallbackTimerRef.current = null
  }, [])

  /** A user gesture supersedes any pending programmatic scroll or fallback settle. */
  const markUserScroll = useCallback(() => {
    programmaticScrollRef.current = null
    clearFallback()
  }, [clearFallback])

  // Center the committed option: instant on the first paint, smooth afterwards.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (scroller == null) return
    const animated = mountedRef.current
    mountedRef.current = true
    scrollColumnToIndex(scroller, clampIndex(activeIndex, optionCount), animated, programmaticScrollRef)
  }, [activeIndex, optionCount])

  const settle = useCallback(() => {
    clearFallback()
    const scroller = scrollerRef.current
    if (scroller == null) return
    const programmaticTop = programmaticScrollRef.current
    programmaticScrollRef.current = null
    if (disabledRef.current) return
    if (programmaticTop != null && Math.abs(scroller.scrollTop - programmaticTop) < 0.5) return
    const index = wheelIndexForScrollTop(scroller.scrollTop, wheelRowHeight(scroller.clientHeight), optionCount)
    const nextFocus = { activeIndex: activeIndexRef.current, index }
    setFocusState((previous) =>
      previous.activeIndex === nextFocus.activeIndex && previous.index === nextFocus.index ? previous : nextFocus,
    )
    commitRef.current(index)
  }, [clearFallback, optionCount])

  const scheduleFallback = useCallback(() => {
    if (settleDelay === 0) {
      settle()
      return
    }
    fallbackTimerRef.current = setTimeout(() => {
      fallbackTimerRef.current = null
      settle()
    }, settleDelay)
  }, [settle, settleDelay])

  // Native scrollend commits the snapped row once; a quiet fallback runs only
  // when the element genuinely lacks the scrollend event.
  useEffect(() => {
    const scroller = scrollerRef.current
    if (scroller == null || !('onscrollend' in scroller)) return
    const handleScrollEnd = () => settle()
    scroller.addEventListener('scrollend', handleScrollEnd)
    return () => scroller.removeEventListener('scrollend', handleScrollEnd)
  }, [settle])

  useEffect(() => () => clearFallback(), [clearFallback])

  useEffect(() => {
    if (previousSettleDelayRef.current === settleDelay) return
    previousSettleDelayRef.current = settleDelay
    if (fallbackTimerRef.current == null) return
    clearFallback()
    scheduleFallback()
  }, [clearFallback, scheduleFallback, settleDelay])

  useEffect(() => {
    if (!disabled) return
    programmaticScrollRef.current = null
    clearFallback()
  }, [clearFallback, disabled])

  const handleScroll = useCallback(
    (event: UIEvent<HTMLDivElement>) => {
      clearFallback()
      if ('onscrollend' in event.currentTarget) return
      scheduleFallback()
    },
    [clearFallback, scheduleFallback],
  )

  /** Focus and center an option (keyboard navigation handles the commit). */
  const focusOption = useCallback((index: number) => {
    const scroller = scrollerRef.current
    if (scroller == null) return
    setFocusState((previous) =>
      previous.activeIndex === activeIndexRef.current && previous.index === index
        ? previous
        : { activeIndex: activeIndexRef.current, index },
    )
    const option = scroller.querySelector<HTMLButtonElement>(`[data-index="${index}"]`)
    option?.focus({ preventScroll: true })
    scrollColumnToIndex(scroller, index, true, programmaticScrollRef)
  }, [])

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.defaultPrevented || disabledRef.current || optionCount <= 0) return
      const current = clampIndex(focusedIndex, optionCount)
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        markUserScroll()
        commitRef.current(current)
        return
      }
      const next = nextWheelIndex(current, event.key, optionCount)
      if (next == null) return
      event.preventDefault()
      markUserScroll()
      if (next === current) return
      focusOption(next)
      // Single-select listbox: moving the active option commits it immediately.
      commitRef.current(next)
    },
    [focusOption, focusedIndex, markUserScroll, optionCount],
  )

  const handleFocusIndex = useCallback((index: number) => {
    setFocusState((previous) =>
      previous.activeIndex === activeIndexRef.current && previous.index === index
        ? previous
        : { activeIndex: activeIndexRef.current, index },
    )
  }, [])

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      markUserScroll()
      draggedRef.current = false
      if (disabledRef.current || event.pointerType !== 'mouse' || event.button !== 0) return
      const scroller = scrollerRef.current
      if (scroller == null) return
      // No pointer capture yet: capturing on pointerdown would retarget the
      // browser's click from the pressed option to the scroller and kill plain
      // mouse clicks. Capture starts only after the drag threshold below.
      dragRef.current = {
        pointerId: event.pointerId,
        startY: event.clientY,
        startTop: scroller.scrollTop,
        captured: false,
      }
    },
    [markUserScroll],
  )

  const handlePointerMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (drag == null || drag.pointerId !== event.pointerId) return
    const scroller = scrollerRef.current
    if (scroller == null) return
    const delta = event.clientY - drag.startY
    if (!drag.captured) {
      // Sub-threshold movement stays a press so the option click still fires.
      if (Math.abs(delta) <= 4) return
      drag.captured = true
      draggedRef.current = true
      if (typeof scroller.setPointerCapture === 'function') scroller.setPointerCapture(event.pointerId)
    }
    scroller.scrollTop = drag.startTop - delta
  }, [])

  const handlePointerUp = useCallback((event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (drag == null || drag.pointerId !== event.pointerId) return
    dragRef.current = null
    const scroller = scrollerRef.current
    if (scroller == null || !drag.captured) return
    if (typeof scroller.hasPointerCapture === 'function' && scroller.hasPointerCapture(event.pointerId)) {
      scroller.releasePointerCapture(event.pointerId)
    }
  }, [])

  const handleWheel = useCallback(() => {
    markUserScroll()
  }, [markUserScroll])

  const handleTouchStart = useCallback(() => {
    markUserScroll()
  }, [markUserScroll])

  /** Suppress the click that follows a mouse drag on an option. */
  const consumeDragClick = useCallback(() => {
    if (!draggedRef.current) return false
    draggedRef.current = false
    return true
  }, [])

  return {
    scrollerRef,
    focusedIndex,
    handleKeyDown,
    handleScroll,
    handleFocusIndex,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleWheel,
    handleTouchStart,
    consumeDragClick,
  }
}

export { useWheelColumn }
export type { UseWheelColumnOptions }
