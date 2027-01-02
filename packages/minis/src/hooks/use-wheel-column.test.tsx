import { act, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { DEFAULT_TIMING } from '../lib/timing'
import { useWheelColumn } from './use-wheel-column'

const scrollEndDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'onscrollend')

function disableScrollEnd() {
  Reflect.deleteProperty(HTMLElement.prototype, 'onscrollend')
}

function dispatchScrollEnd(scroller: HTMLElement) {
  fireEvent(scroller, new Event('scrollend'))
}

type WheelHarnessProps = {
  optionCount?: number
  activeIndex?: number
  disabled?: boolean
  scrollEndDelay?: number
  onCommit: (index: number) => void
}

function WheelHarness({
  optionCount = 5,
  activeIndex = 0,
  disabled = false,
  scrollEndDelay,
  onCommit,
}: WheelHarnessProps) {
  const wheel = useWheelColumn({ optionCount, activeIndex, disabled, scrollEndDelay, onCommitIndex: onCommit })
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
    if (scrollEndDescriptor) Object.defineProperty(HTMLElement.prototype, 'onscrollend', scrollEndDescriptor)
    else Reflect.deleteProperty(HTMLElement.prototype, 'onscrollend')
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('commits once on native scrollend and ignores a programmatic recenter', () => {
    const onCommit = vi.fn()
    const { container, rerender } = render(<WheelHarness activeIndex={0} onCommit={onCommit} />)
    const scroller = scrollerOf(container)
    const scrollTo = mockGeometry(scroller)

    // Programmatic centering scrolls smoothly and its scrollend never commits.
    rerender(<WheelHarness activeIndex={2} onCommit={onCommit} />)
    expect(scrollTo).toHaveBeenCalledWith({ top: 96, behavior: 'smooth' })
    fireEvent.scroll(scroller)
    dispatchScrollEnd(scroller)
    expect(onCommit).not.toHaveBeenCalled()

    // User wheel intent clears the programmatic target; scrollend commits once.
    fireEvent.wheel(scroller)
    scroller.scrollTop = 48
    fireEvent.scroll(scroller)
    scroller.scrollTop = 144
    fireEvent.scroll(scroller)
    expect(vi.getTimerCount()).toBe(0)
    expect(onCommit).not.toHaveBeenCalled()
    dispatchScrollEnd(scroller)
    expect(onCommit).toHaveBeenCalledTimes(1)
    expect(onCommit).toHaveBeenCalledWith(3)
    // The settled option becomes the roving tab stop.
    expect(optionOf(container, 3)).toHaveAttribute('tabindex', '0')
    expect(optionOf(container, 0)).toHaveAttribute('tabindex', '-1')
  })

  it('commits an interrupted programmatic scroll at its new position', () => {
    const onCommit = vi.fn()
    const { container, rerender } = render(<WheelHarness activeIndex={0} onCommit={onCommit} />)
    const scroller = scrollerOf(container)
    mockGeometry(scroller)
    rerender(<WheelHarness activeIndex={2} onCommit={onCommit} />)
    expect(scroller.scrollTop).toBe(96)

    // A user touch interrupts the smooth recenter before its scrollend arrives.
    fireEvent.touchStart(scroller)
    scroller.scrollTop = 144
    fireEvent.scroll(scroller)
    dispatchScrollEnd(scroller)
    expect(onCommit).toHaveBeenCalledTimes(1)
    expect(onCommit).toHaveBeenCalledWith(3)
  })

  it('uses a quiet fallback only when scrollend is unsupported', () => {
    disableScrollEnd()
    const onCommit = vi.fn()
    const { container } = render(<WheelHarness activeIndex={0} onCommit={onCommit} />)
    const scroller = scrollerOf(container)
    mockGeometry(scroller)

    scroller.scrollTop = 48
    fireEvent.scroll(scroller)
    scroller.scrollTop = 144
    fireEvent.scroll(scroller)
    act(() => {
      vi.advanceTimersByTime(DEFAULT_TIMING.timePicker.scrollEndDelay - 10)
    })
    expect(onCommit).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(10)
    })
    expect(onCommit).toHaveBeenCalledTimes(1)
    expect(onCommit).toHaveBeenCalledWith(3)
  })

  it('uses the caller delay and commits immediately with a zero fallback', () => {
    disableScrollEnd()
    const onCommit = vi.fn()
    const { container, rerender } = render(<WheelHarness activeIndex={0} scrollEndDelay={50} onCommit={onCommit} />)
    const scroller = scrollerOf(container)
    mockGeometry(scroller)
    scroller.scrollTop = 48
    fireEvent.scroll(scroller)
    act(() => vi.advanceTimersByTime(49))
    expect(onCommit).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(1))
    expect(onCommit).toHaveBeenCalledWith(1)

    onCommit.mockClear()
    rerender(<WheelHarness activeIndex={0} scrollEndDelay={0} onCommit={onCommit} />)
    scroller.scrollTop = 96
    fireEvent.scroll(scroller)
    expect(onCommit).toHaveBeenCalledWith(2)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('reschedules a pending fallback when the caller changes its delay', () => {
    disableScrollEnd()
    const onCommit = vi.fn()
    const { container, rerender } = render(<WheelHarness activeIndex={0} scrollEndDelay={50} onCommit={onCommit} />)
    const scroller = scrollerOf(container)
    mockGeometry(scroller)
    scroller.scrollTop = 48
    fireEvent.scroll(scroller)
    act(() => vi.advanceTimersByTime(25))
    expect(onCommit).not.toHaveBeenCalled()

    rerender(<WheelHarness activeIndex={0} scrollEndDelay={40} onCommit={onCommit} />)
    act(() => vi.advanceTimersByTime(39))
    expect(onCommit).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(1))
    expect(onCommit).toHaveBeenCalledOnce()
    expect(onCommit).toHaveBeenCalledWith(1)
  })

  it('ignores a programmatic recenter under the fallback', () => {
    disableScrollEnd()
    const onCommit = vi.fn()
    const { container, rerender } = render(<WheelHarness activeIndex={0} onCommit={onCommit} />)
    const scroller = scrollerOf(container)
    mockGeometry(scroller)

    rerender(<WheelHarness activeIndex={2} onCommit={onCommit} />)
    expect(scroller.scrollTop).toBe(96)
    fireEvent.scroll(scroller)
    act(() => {
      vi.advanceTimersByTime(DEFAULT_TIMING.timePicker.scrollEndDelay + 10)
    })
    expect(onCommit).not.toHaveBeenCalled()
  })

  it('cancels the fallback on movement, disable and unmount', () => {
    disableScrollEnd()
    const onCommit = vi.fn()
    const { container, rerender, unmount } = render(<WheelHarness activeIndex={0} onCommit={onCommit} />)
    const scroller = scrollerOf(container)
    mockGeometry(scroller)

    scroller.scrollTop = 48
    fireEvent.scroll(scroller)
    expect(vi.getTimerCount()).toBe(1)
    fireEvent.wheel(scroller)
    expect(vi.getTimerCount()).toBe(0)
    act(() => {
      vi.advanceTimersByTime(DEFAULT_TIMING.timePicker.scrollEndDelay + 10)
    })
    expect(onCommit).not.toHaveBeenCalled()

    fireEvent.scroll(scroller)
    expect(vi.getTimerCount()).toBe(1)
    rerender(<WheelHarness activeIndex={0} disabled onCommit={onCommit} />)
    expect(vi.getTimerCount()).toBe(0)

    rerender(<WheelHarness activeIndex={0} onCommit={onCommit} />)
    fireEvent.scroll(scroller)
    expect(vi.getTimerCount()).toBe(1)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
    expect(onCommit).not.toHaveBeenCalled()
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
    dispatchScrollEnd(scroller)
    fireEvent.keyDown(optionOf(container, 0), { key: 'ArrowDown' })
    expect(onCommit).not.toHaveBeenCalled()
  })
})
