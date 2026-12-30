import { act, render } from '@testing-library/react'
import { useRef } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useSelectionIndicator } from './use-selection-indicator'

class StubResizeObserver {
  static instances: StubResizeObserver[] = []
  readonly observed: Element[] = []
  disconnected = false
  constructor(readonly callback: ResizeObserverCallback) {
    StubResizeObserver.instances.push(this)
  }
  observe(node: Element) {
    this.observed.push(node)
  }
  unobserve() {}
  disconnect() {
    this.disconnected = true
  }
  trigger() {
    this.callback([], this as unknown as ResizeObserver)
  }
}

function rect(left: number, top: number, width: number, height: number): DOMRect {
  return new DOMRect(left, top, width, height)
}

function Probe({
  values = ['a', 'b'],
  selected,
  animation,
  targetSelector,
}: {
  values?: string[]
  selected: string | undefined
  animation?: boolean | { duration?: number; easing?: string }
  targetSelector?: string
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { registerItem, style, ready } = useSelectionIndicator({
    containerRef,
    values,
    selected,
    animation,
    targetSelector,
  })
  return (
    <div data-testid="container" ref={containerRef}>
      {values.map((value) => (
        <div key={value} data-testid={`item-${value}`} ref={(node) => registerItem(value, node)}>
          <span data-testid={`target-${value}`} data-slot="target" />
        </div>
      ))}
      <span data-testid="indicator" data-ready={ready ? 'true' : 'false'} style={style} />
    </div>
  )
}

function mockRect(element: Element, value: DOMRect) {
  element.getBoundingClientRect = () => value
}

function installFrameQueue() {
  const frames = new Map<number, FrameRequestCallback>()
  let nextId = 1
  const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    const id = nextId
    nextId += 1
    frames.set(id, callback)
    return id
  })
  const cancel = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
    frames.delete(id)
  })
  return {
    raf,
    cancel,
    flush() {
      for (const [id, callback] of frames) {
        frames.delete(id)
        callback(16)
      }
    },
    restore() {
      raf.mockRestore()
      cancel.mockRestore()
    },
  }
}

const originalResizeObserver = globalThis.ResizeObserver

afterEach(() => {
  StubResizeObserver.instances = []
  globalThis.ResizeObserver = originalResizeObserver
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('useSelectionIndicator', () => {
  it('does not transition on first mount, then enables the default 220ms contract after the first frame', () => {
    const frames = installFrameQueue()
    const view = render(<Probe selected="a" />)
    const indicator = view.getByTestId('indicator')
    expect(indicator).toHaveAttribute('data-ready', 'false')
    expect(indicator.style.getPropertyValue('--minis-indicator-duration')).toBe('0ms')
    expect(indicator.style.getPropertyValue('--minis-indicator-easing')).toBe('cubic-bezier(0.32, 0.72, 0, 1)')

    act(() => frames.flush())
    expect(indicator).toHaveAttribute('data-ready', 'true')
    expect(indicator.style.getPropertyValue('--minis-indicator-duration')).toBe('220ms')
    frames.restore()
  })

  it('treats animation=false and duration 0 as instant and validates custom config', () => {
    const frames = installFrameQueue()
    const off = render(<Probe selected="a" animation={false} />)
    act(() => frames.flush())
    expect(off.getByTestId('indicator').style.getPropertyValue('--minis-indicator-duration')).toBe('0ms')
    off.unmount()

    const offZero = render(<Probe selected="a" animation={{ duration: 0 }} />)
    act(() => frames.flush())
    expect(offZero.getByTestId('indicator').style.getPropertyValue('--minis-indicator-duration')).toBe('0ms')
    offZero.unmount()

    const custom = render(<Probe selected="a" animation={{ duration: 120, easing: '  linear  ' }} />)
    act(() => frames.flush())
    const indicator = custom.getByTestId('indicator')
    expect(indicator.style.getPropertyValue('--minis-indicator-duration')).toBe('120ms')
    expect(indicator.style.getPropertyValue('--minis-indicator-easing')).toBe('linear')
    custom.unmount()

    const invalid = render(<Probe selected="a" animation={{ duration: -5, easing: 'nope' }} />)
    act(() => frames.flush())
    const fallback = invalid.getByTestId('indicator')
    expect(fallback.style.getPropertyValue('--minis-indicator-duration')).toBe('220ms')
    expect(fallback.style.getPropertyValue('--minis-indicator-easing')).toBe('cubic-bezier(0.32, 0.72, 0, 1)')
    frames.restore()
  })

  it('measures selection updates in scroll-content coordinates so scrolling never detaches the indicator', () => {
    const frames = installFrameQueue()
    const view = render(<Probe selected="a" />)
    const container = view.getByTestId('container')
    const itemA = view.getByTestId('item-a')
    const itemB = view.getByTestId('item-b')
    mockRect(container, rect(0, 0, 300, 40))
    mockRect(itemA, rect(10, 5, 80, 30))
    mockRect(itemB, rect(100, 5, 70, 30))
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    const indicator = view.getByTestId('indicator')
    expect(indicator.style.transform).toBe('translate3d(10px, 5px, 0px)')
    expect(indicator.style.width).toBe('80px')
    expect(indicator.style.height).toBe('30px')
    expect(indicator.style.visibility).toBe('visible')

    view.rerender(<Probe selected="b" />)
    expect(indicator.style.transform).toBe('translate3d(100px, 5px, 0px)')
    expect(indicator.style.width).toBe('70px')

    // Scrolling shifts the target rect by -scrollLeft; the content coordinate must stay 100px.
    container.scrollLeft = 50
    mockRect(itemB, rect(50, 5, 70, 30))
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(indicator.style.transform).toBe('translate3d(100px, 5px, 0px)')
    frames.restore()
  })

  it('measures RTL indicators from the inline start with the mirrored transform', () => {
    const frames = installFrameQueue()
    const view = render(<Probe selected="b" />)
    const container = view.getByTestId('container')
    const itemB = view.getByTestId('item-b')
    container.setAttribute('dir', 'rtl')
    mockRect(container, rect(0, 0, 300, 40))
    mockRect(itemB, rect(150, 5, 80, 30))
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    const indicator = view.getByTestId('indicator')
    expect(indicator.style.transform).toBe('translate3d(-70px, 5px, 0px)')

    container.scrollLeft = -30
    mockRect(itemB, rect(180, 5, 80, 30))
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(indicator.style.transform).toBe('translate3d(-70px, 5px, 0px)')
    frames.restore()
  })

  it('observes the container and every rendered item, updates on reflow and cleanup disconnects', () => {
    const frames = installFrameQueue()
    const rafCancel = frames.cancel
    globalThis.ResizeObserver = StubResizeObserver as unknown as typeof ResizeObserver
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const view = render(<Probe values={['a', 'b', 'c']} selected="a" />)
    const container = view.getByTestId('container')
    const items = ['a', 'b', 'c'].map((value) => view.getByTestId(`item-${value}`))
    mockRect(container, rect(0, 0, 300, 40))
    mockRect(items[0]!, rect(10, 0, 80, 40))
    mockRect(items[1]!, rect(100, 0, 80, 40))
    mockRect(items[2]!, rect(190, 0, 80, 40))
    expect(StubResizeObserver.instances).toHaveLength(1)
    const observer = StubResizeObserver.instances[0]!
    expect(observer.observed).toContain(container)
    for (const item of items) expect(observer.observed).toContain(item)
    expect(addSpy).toHaveBeenCalledWith('resize', expect.any(Function))

    // Font/layout reflow: ResizeObserver callback remeasures a wider selected item.
    mockRect(items[0]!, rect(10, 0, 120, 40))
    act(() => observer.trigger())
    expect(view.getByTestId('indicator').style.width).toBe('120px')

    // Window resize also remeasures.
    mockRect(items[0]!, rect(10, 0, 60, 40))
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(view.getByTestId('indicator').style.width).toBe('60px')

    // Reorder/shrink: new item order reruns observation and measurement.
    view.rerender(<Probe values={['c', 'b', 'a']} selected="a" />)
    expect(observer.disconnected).toBe(true)
    expect(StubResizeObserver.instances).toHaveLength(2)
    const nextObserver = StubResizeObserver.instances[1]!
    expect(nextObserver.observed).toHaveLength(4)
    expect(view.getByTestId('indicator').style.width).toBe('60px')

    view.unmount()
    expect(nextObserver.disconnected).toBe(true)
    expect(removeSpy).toHaveBeenCalledWith('resize', expect.any(Function))
    expect(rafCancel).toHaveBeenCalled()
    frames.restore()
  })

  it('uses the target selector inside the selected item and falls back when missing', () => {
    const frames = installFrameQueue()
    const view = render(<Probe selected="a" targetSelector="[data-slot='target']" />)
    const container = view.getByTestId('container')
    const itemA = view.getByTestId('item-a')
    const targetA = view.getByTestId('target-a')
    mockRect(container, rect(0, 0, 300, 40))
    mockRect(itemA, rect(10, 0, 80, 40))
    mockRect(targetA, rect(30, 8, 40, 20))
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    const indicator = view.getByTestId('indicator')
    expect(indicator.style.transform).toBe('translate3d(30px, 8px, 0px)')
    expect(indicator.style.width).toBe('40px')
    expect(indicator.style.height).toBe('20px')
    view.unmount()

    const fallback = render(<Probe selected="a" targetSelector="[data-slot='missing']" />)
    const fallbackContainer = fallback.getByTestId('container')
    const fallbackItem = fallback.getByTestId('item-a')
    mockRect(fallbackContainer, rect(0, 0, 300, 40))
    mockRect(fallbackItem, rect(12, 4, 90, 32))
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(fallback.getByTestId('indicator').style.width).toBe('90px')
    frames.restore()
  })

  it('hides the indicator when selection is empty or missing and cleans up pending frame on unmount', () => {
    const frames = installFrameQueue()
    const view = render(<Probe selected={undefined} />)
    const indicator = view.getByTestId('indicator')
    expect(indicator.style.visibility).toBe('hidden')
    expect(indicator.style.width).toBe('0px')

    view.rerender(<Probe selected="missing" />)
    expect(indicator.style.visibility).toBe('hidden')

    const container = view.getByTestId('container')
    mockRect(container, rect(0, 0, 300, 40))
    mockRect(view.getByTestId('item-a'), rect(10, 0, 80, 40))
    view.rerender(<Probe selected="a" />)
    expect(indicator.style.visibility).toBe('visible')
    expect(indicator.style.width).toBe('80px')

    view.unmount()
    expect(frames.cancel).toHaveBeenCalled()
    frames.restore()
  })

  it('renders a hidden unmeasured indicator during SSR without scheduling frames or reading the window', () => {
    const raf = vi.spyOn(window, 'requestAnimationFrame')
    const html = renderToString(<Probe selected="a" />)
    expect(html).toContain('data-ready="false"')
    expect(html).toContain('visibility:hidden')
    expect(html).toContain('--minis-indicator-duration:0ms')
    expect(raf).not.toHaveBeenCalled()
  })
})
