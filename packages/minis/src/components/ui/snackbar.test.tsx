import { act, fireEvent, render } from '@testing-library/react'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { PortalContext } from '../../primitives/portal'
import { renderWithHostBack } from '../../testing/host-back'
import { Snackbar } from './snackbar'

function snackbars() {
  return [...document.querySelectorAll<HTMLElement>('[data-slot="snackbar"]')]
}

function SnackbarStack({ count }: { count: number }) {
  const [open, setOpen] = useState(() => Array.from({ length: count }, () => true))
  return (
    <>
      {open.map((isOpen, index) => (
        <Snackbar
          key={index}
          open={isOpen}
          duration={0}
          onOpenChange={(next) => setOpen((current) => current.map((value, item) => (item === index ? next : value)))}
        >
          {`Message ${index + 1}`}
        </Snackbar>
      ))}
    </>
  )
}

describe('Snackbar', () => {
  it('shows a status message and closes', () => {
    const onOpenChange = vi.fn()
    const { getByRole, getByText } = render(
      <Snackbar defaultOpen duration={0} onOpenChange={onOpenChange}>
        Saved
      </Snackbar>,
    )
    expect(getByRole('status')).toHaveAttribute('data-slot', 'snackbar')
    expect(getByText('Saved')).toBeInTheDocument()
    fireEvent.click(getByRole('button', { name: 'Close' }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('renders the before slot', () => {
    const { getByRole } = render(
      <Snackbar defaultOpen duration={0} before="Done">
        Saved
      </Snackbar>,
    )
    expect(getByRole('status').querySelector('[data-slot="snackbar-before"]')).toHaveTextContent('Done')
  })

  it('closes through an icon button named Close', () => {
    const onOpenChange = vi.fn()
    const { getByRole } = render(
      <Snackbar defaultOpen duration={0} onOpenChange={onOpenChange}>
        Saved
      </Snackbar>,
    )
    const close = getByRole('button', { name: 'Close' })

    expect(close).toHaveAttribute('data-slot', 'snackbar-close')
    expect(close.querySelector('svg')).not.toBeNull()
    expect(getByRole('status').className).toContain('shadow-overlay')

    fireEvent.click(close)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('keeps a single open snackbar in front with its content visible', () => {
    const { getByRole } = render(
      <Snackbar defaultOpen duration={0}>
        Saved
      </Snackbar>,
    )
    const snackbar = getByRole('status')
    expect(snackbar).toHaveAttribute('data-front', 'true')
    expect(snackbar).toHaveAttribute('data-stack-index', '0')
    expect(snackbar).toHaveAttribute('data-visible', 'true')
    expect(snackbar.querySelector('[data-slot="snackbar-body"]')).toHaveTextContent('Saved')
  })

  it('puts the newest open snackbar in front and hides the content behind it', () => {
    render(<SnackbarStack count={2} />)
    const [older, newer] = snackbars()
    expect(older).toBeDefined()
    expect(newer).toBeDefined()
    expect(older).toHaveTextContent('Message 1')
    expect(newer).toHaveTextContent('Message 2')
    expect(newer).toHaveAttribute('data-front', 'true')
    expect(newer).toHaveAttribute('data-stack-index', '0')
    expect(older).toHaveAttribute('data-front', 'false')
    expect(older).toHaveAttribute('data-stack-index', '1')
    expect(older).toHaveAttribute('aria-hidden', 'true')
    expect(older).toHaveAttribute('inert')
    expect(older?.style.getPropertyValue('--snackbar-index')).toBe('1')
  })

  it('shows at most three snackbars and keeps later ones mounted', () => {
    render(<SnackbarStack count={4} />)
    const items = snackbars()
    expect(items).toHaveLength(4)
    expect(items[3]).toHaveAttribute('data-front', 'true')
    expect(items[2]).toHaveAttribute('data-visible', 'true')
    expect(items[1]).toHaveAttribute('data-visible', 'true')
    expect(items[0]).toHaveAttribute('data-visible', 'false')
    expect(items[0]).toHaveAttribute('data-stack-index', '3')
  })

  it('restacks the remaining snackbars after the front snackbar closes', () => {
    const { getByRole } = render(<SnackbarStack count={3} />)
    fireEvent.click(getByRole('button', { name: 'Close' }))
    const openItems = snackbars().filter((item) => item.getAttribute('data-state') === 'open')
    expect(openItems).toHaveLength(2)
    const older = openItems.find((item) => item.textContent?.includes('Message 1'))
    const newer = openItems.find((item) => item.textContent?.includes('Message 2'))
    expect(older).toBeDefined()
    expect(newer).toBeDefined()
    expect(newer).toHaveAttribute('data-front', 'true')
    expect(newer).toHaveAttribute('data-stack-index', '0')
    expect(newer).not.toHaveAttribute('aria-hidden')
    expect(older).toHaveAttribute('data-front', 'false')
    expect(older).toHaveAttribute('data-stack-index', '1')
    expect(older).toHaveAttribute('aria-hidden', 'true')
    expect(older).toHaveAttribute('inert')
    expect(older?.style.getPropertyValue('--snackbar-index')).toBe('1')
  })

  it('keeps the closing snackbar at its stack position while it exits', () => {
    render(<SnackbarStack count={3} />)
    const front = snackbars().find((item) => item.textContent?.includes('Message 3')) as HTMLElement
    fireEvent.click(front.querySelector('[data-slot="snackbar-close"]') as HTMLElement)

    const exiting = snackbars().find((item) => item.textContent?.includes('Message 3')) as HTMLElement
    expect(exiting).toBeInTheDocument()
    expect(exiting).toHaveAttribute('data-state', 'closed')
    expect(exiting).toHaveAttribute('data-front', 'true')
    expect(exiting).toHaveAttribute('data-stack-index', '0')
  })

  it('keeps stack height tracking when the caller passes a ref', () => {
    const originalObserver = global.ResizeObserver
    let observed = 0
    class StubObserver {
      observe() {
        observed += 1
      }
      disconnect() {}
      unobserve() {}
    }
    global.ResizeObserver = StubObserver as unknown as typeof ResizeObserver
    try {
      const ref = createRef<HTMLDivElement>()
      const older = render(
        <Snackbar defaultOpen duration={0}>
          Older
        </Snackbar>,
      )
      render(
        <Snackbar ref={ref} defaultOpen duration={0}>
          Newer
        </Snackbar>,
      )
      const nodes = snackbars()
      const olderNode = nodes[0] as HTMLElement
      const newerNode = nodes[1] as HTMLElement
      expect(olderNode).toBeDefined()
      expect(newerNode).toBeDefined()

      expect(ref.current).toBe(newerNode)
      Object.defineProperty(newerNode, 'offsetHeight', { configurable: true, value: 48 })
      older.rerender(
        <Snackbar defaultOpen duration={0}>
          Older
        </Snackbar>,
      )

      expect(observed).toBe(2)
      expect(olderNode.style.getPropertyValue('--snackbar-front-height')).toBe('48px')
    } finally {
      global.ResizeObserver = originalObserver
    }
  })

  it('auto-closes once after duration across parent re-renders', () => {
    vi.useFakeTimers()
    try {
      const onOpenChange = vi.fn()
      function Wrapper({ text }: { text: string }) {
        return (
          <Snackbar open duration={100} onOpenChange={onOpenChange}>
            {text}
          </Snackbar>
        )
      }
      const { rerender } = render(<Wrapper text="one" />)
      act(() => {
        vi.advanceTimersByTime(40)
        rerender(<Wrapper text="two" />)
      })
      act(() => {
        vi.advanceTimersByTime(40)
        rerender(<Wrapper text="three" />)
      })
      expect(onOpenChange).not.toHaveBeenCalled()

      act(() => {
        vi.advanceTimersByTime(40)
      })

      expect(onOpenChange).toHaveBeenCalledTimes(1)
      expect(onOpenChange).toHaveBeenCalledWith(false)
    } finally {
      vi.useRealTimers()
    }
  })

  it('keeps stacks independent between portals and moves observation with the front card', () => {
    const first = document.createElement('div')
    const second = document.createElement('div')
    const observe = vi.fn()
    const disconnect = vi.fn()
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = observe
        disconnect = disconnect
      },
    )
    try {
      const { rerender, unmount } = render(
        <PortalContext value={first}>
          <Snackbar open duration={0}>
            Message
          </Snackbar>
        </PortalContext>,
      )
      const original = first.firstElementChild
      expect(observe).toHaveBeenCalledWith(original)
      rerender(
        <PortalContext value={second}>
          <Snackbar open duration={0}>
            Message
          </Snackbar>
        </PortalContext>,
      )
      expect(first).toBeEmptyDOMElement()
      expect(second.firstElementChild).toHaveAttribute('data-front', 'true')
      expect(observe.mock.lastCall?.[0]).toBe(second.firstElementChild)
      expect(disconnect).toHaveBeenCalledTimes(1)
      unmount()
      expect(disconnect).toHaveBeenCalledTimes(2)
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('cancels a pending exit when reopened and rejoins the stack at the front', () => {
    vi.useFakeTimers()
    try {
      const { rerender } = render(
        <>
          <Snackbar open duration={0}>
            First
          </Snackbar>
          <Snackbar open duration={0}>
            Second
          </Snackbar>
        </>,
      )
      rerender(
        <>
          <Snackbar open={false} duration={0}>
            First
          </Snackbar>
          <Snackbar open duration={0}>
            Second
          </Snackbar>
        </>,
      )
      expect(snackbars()[0]).toHaveAttribute('data-state', 'closed')
      rerender(
        <>
          <Snackbar open duration={0}>
            First
          </Snackbar>
          <Snackbar open duration={0}>
            Second
          </Snackbar>
        </>,
      )
      act(() => {
        vi.runOnlyPendingTimers()
      })
      expect(snackbars()).toHaveLength(2)
      expect(snackbars()[0]).toHaveAttribute('data-front', 'true')
      expect(snackbars()[1]).toHaveAttribute('data-stack-index', '1')
    } finally {
      vi.useRealTimers()
    }
  })

  it('never acquires host Back while open', async () => {
    const { view, counts, connect } = renderWithHostBack(
      <Snackbar defaultOpen duration={0}>
        Saved
      </Snackbar>,
    )
    await connect()
    expect(view.getByRole('status')).toBeInTheDocument()
    expect(counts.acquisitions).toBe(0)
    expect(view.queryByTestId('host-back')).toBeNull()
  })
})
