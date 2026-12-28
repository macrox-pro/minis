import { act, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { TIME_PICKER_SETTLE_DELAY } from '../lib/time-picker'
import { useWheelColumn } from './use-wheel-column'

type WheelHarnessProps = {
  optionCount?: number
  activeIndex?: number
  disabled?: boolean
  onCommit: (index: number) => void
}

function WheelHarness({ optionCount = 5, activeIndex = 0, disabled = false, onCommit }: WheelHarnessProps) {
  const wheel = useWheelColumn({ optionCount, activeIndex, disabled, onCommitIndex: onCommit })
  return (
    <div
      ref={wheel.scrollerRef}
      data-testid="scroller"
      role="listbox"
      aria-label="Wheel"
      onKeyDown={wheel.handleKeyDown}
      onScroll={wheel.handleScroll}
      onWheel={wheel.handleWheel}
      onTouchStart={wheel.handleTouchStart}
      onPointerDown={wheel.handlePointerDown}
      onPointerMove={wheel.handlePointerMove}
      onPointerUp={wheel.handlePointerUp}
      onPointerCancel={wheel.handlePointerUp}
    >
      {Array.from({ length: optionCount }, (_, index) => (
        <button
          key={index}
          type="button"
          role="option"
          data-index={index}
          tabIndex={index === wheel.focusedIndex ? 0 : -1}
          onFocus={() => wheel.handleFocusIndex(index)}
          onClick={() => {
            if (wheel.consumeDragClick()) return
            onCommit(index)
          }}
        >
          {String(index).padStart(2, '0')}
        </button>
      ))}
    </div>
  )
}

function scrollerOf(container: HTMLElement): HTMLDivElement {
  const scroller = container.querySelector<HTMLDivElement>('[data-testid="scroller"]')
  expect(scroller).not.toBeNull()
  return scroller as HTMLDivElement
}

function optionOf(container: HTMLElement, index: number): HTMLButtonElement {
  const option = container.querySelector<HTMLButtonElement>(`[data-index="${index}"]`)
  expect(option).not.toBeNull()
  return option as HTMLButtonElement
}

function mockGeometry(scroller: HTMLDivElement) {
  Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 144 })
  const scrollTo = vi.fn((options: ScrollToOptions) => {
    scroller.scrollTop = options.top ?? 0
  })
  Object.defineProperty(scroller, 'scrollTo', { configurable: true, value: scrollTo })
  return scrollTo
}

function stubPointerCapture(scroller: HTMLDivElement) {
  const captured = new Set<number>()
  const set = vi.fn((id: number) => {
    captured.add(id)
  })
  const release = vi.fn((id: number) => {
    captured.delete(id)
  })
  const has = vi.fn((id: number) => captured.has(id))
  Object.defineProperty(scroller, 'setPointerCapture', { configurable: true, value: set })
  Object.defineProperty(scroller, 'hasPointerCapture', { configurable: true, value: has })
  Object.defineProperty(scroller, 'releasePointerCapture', { configurable: true, value: release })
  return { set, release, has }
}

describe('useWheelColumn', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('debounces scroll settles once and suppresses programmatic scroll settles', () => {
    const onCommit = vi.fn()
    const { container, rerender } = render(<WheelHarness activeIndex={0} onCommit={onCommit} />)
    const scroller = scrollerOf(container)
    const scrollTo = mockGeometry(scroller)

    // Programmatic centering scrolls smoothly and its settle never commits.
    rerender(<WheelHarness activeIndex={2} onCommit={onCommit} />)
    expect(scrollTo).toHaveBeenCalledWith({ top: 96, behavior: 'smooth' })
    fireEvent.scroll(scroller)
    act(() => {
      vi.advanceTimersByTime(TIME_PICKER_SETTLE_DELAY + 10)
    })
    expect(onCommit).not.toHaveBeenCalled()

    // User wheel intent re-enables settles; frames restart the timer.
    fireEvent.wheel(scroller)
    scroller.scrollTop = 48
    fireEvent.scroll(scroller)
    scroller.scrollTop = 144
    fireEvent.scroll(scroller)
    act(() => {
      vi.advanceTimersByTime(TIME_PICKER_SETTLE_DELAY - 10)
    })
    expect(onCommit).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(10)
    })
    expect(onCommit).toHaveBeenCalledTimes(1)
    expect(onCommit).toHaveBeenCalledWith(3)
    // The settled option becomes the roving tab stop.
    expect(optionOf(container, 3)).toHaveAttribute('tabindex', '0')
    expect(optionOf(container, 0)).toHaveAttribute('tabindex', '-1')
  })

  it('captures the pointer only after the drag threshold and releases it on up or cancel', () => {
    const onCommit = vi.fn()
    const { container } = render(<WheelHarness activeIndex={0} onCommit={onCommit} />)
    const scroller = scrollerOf(container)
    mockGeometry(scroller)
    const capture = stubPointerCapture(scroller)
    scroller.scrollTop = 96

    // A plain press stays uncaptured, does not scroll and lets the click commit.
    fireEvent.pointerDown(optionOf(container, 0), { pointerType: 'mouse', button: 0, pointerId: 1, clientY: 100 })
    fireEvent.pointerMove(optionOf(container, 0), { pointerType: 'mouse', pointerId: 1, clientY: 103 })
    expect(capture.set).not.toHaveBeenCalled()
    expect(scroller.scrollTop).toBe(96)
    fireEvent.pointerUp(optionOf(container, 0), { pointerType: 'mouse', pointerId: 1, clientY: 103 })
    fireEvent.click(optionOf(container, 0))
    expect(onCommit).toHaveBeenLastCalledWith(0)
    onCommit.mockClear()

    // Crossing the 4px threshold starts the drag, captures and scrolls.
    fireEvent.pointerDown(optionOf(container, 1), { pointerType: 'mouse', button: 0, pointerId: 2, clientY: 100 })
    fireEvent.pointerMove(scroller, { pointerType: 'mouse', pointerId: 2, clientY: 148 })
    expect(capture.set).toHaveBeenCalledWith(2)
    expect(scroller.scrollTop).toBe(48)
    fireEvent.pointerUp(scroller, { pointerType: 'mouse', pointerId: 2, clientY: 148 })
    expect(capture.release).toHaveBeenCalledWith(2)
    // The click that ends the drag is suppressed; the next click commits.
    fireEvent.click(optionOf(container, 1))
    expect(onCommit).not.toHaveBeenCalled()
    fireEvent.click(optionOf(container, 2))
    expect(onCommit).toHaveBeenLastCalledWith(2)
    onCommit.mockClear()

    // A cancelled drag also releases its capture.
    fireEvent.pointerDown(optionOf(container, 0), { pointerType: 'mouse', button: 0, pointerId: 3, clientY: 100 })
    fireEvent.pointerMove(scroller, { pointerType: 'mouse', pointerId: 3, clientY: 160 })
    expect(capture.set).toHaveBeenCalledWith(3)
    fireEvent.pointerCancel(scroller, { pointerType: 'mouse', pointerId: 3, clientY: 160 })
    expect(capture.release).toHaveBeenCalledWith(3)
  })

  it('ignores scroll settles, drags and keyboard movement while disabled', () => {
    const onCommit = vi.fn()
    const { container } = render(<WheelHarness disabled onCommit={onCommit} />)
    const scroller = scrollerOf(container)
    mockGeometry(scroller)
    const capture = stubPointerCapture(scroller)
    fireEvent.pointerDown(scroller, { pointerType: 'mouse', button: 0, pointerId: 1, clientY: 100 })
    fireEvent.pointerMove(scroller, { pointerType: 'mouse', pointerId: 1, clientY: 180 })
    expect(capture.set).not.toHaveBeenCalled()
    expect(scroller.scrollTop).toBe(0)
    fireEvent.wheel(scroller)
    scroller.scrollTop = 96
    fireEvent.scroll(scroller)
    act(() => {
      vi.advanceTimersByTime(TIME_PICKER_SETTLE_DELAY + 10)
    })
    fireEvent.keyDown(optionOf(container, 0), { key: 'ArrowDown' })
    expect(onCommit).not.toHaveBeenCalled()
  })

  it('clears a pending settle timer on unmount', () => {
    const onCommit = vi.fn()
    const { container, unmount } = render(<WheelHarness onCommit={onCommit} />)
    const scroller = scrollerOf(container)
    mockGeometry(scroller)
    scroller.scrollTop = 48
    fireEvent.scroll(scroller)
    expect(vi.getTimerCount()).toBe(1)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
    expect(onCommit).not.toHaveBeenCalled()
  })
})
