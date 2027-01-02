import { act, fireEvent, render, within } from '@testing-library/react'
import type { CSSProperties } from 'react'
import { createRef, StrictMode, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { PortalContext } from '../../primitives/portal'
import { renderWithHostBack } from '../../testing/host-back'
import { Snackbar } from './snackbar'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

type Deferred<T> = {
  promise: Promise<T>
  resolve: (value: T) => void
  reject: (reason?: unknown) => void
}

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

function cardAnimation(
  card: HTMLElement,
  finished: Promise<unknown>,
  overrides: Partial<{
    animationName: string
    playState: string
    effect: unknown
    cancel: () => void
  }> = {},
) {
  return {
    effect: {
      target: card,
      pseudoElement: null,
      getComputedTiming: () => ({ duration: 160, iterations: 1, endTime: 160 }),
    },
    animationName: 'minis-snackbar-out',
    playState: 'running',
    finished,
    cancel: vi.fn(),
    ...overrides,
  } as unknown as Animation
}

function mockAnimations(card: HTMLElement, getAnimations: () => Animation[]) {
  Object.defineProperty(card, 'getAnimations', { configurable: true, value: getAnimations })
}

function snackbars() {
  return [...document.querySelectorAll<HTMLElement>('[data-slot="snackbar"]')]
}

function cardOf(snackbar: HTMLElement) {
  return snackbar.querySelector('[data-slot="snackbar-card"]') as HTMLElement
}

function closeOf(snackbar: HTMLElement) {
  return snackbar.querySelector('[data-slot="snackbar-close"]') as HTMLElement
}

async function resolveDeferred<T>(item: Deferred<T>, value: T) {
  await act(async () => {
    item.resolve(value)
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()
  })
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
  it('shows a status message and closes through the accessible Close button', () => {
    const onOpenChange = vi.fn()
    const { getByRole, getByText, queryByRole } = render(
      <Snackbar defaultOpen duration={0} onOpenChange={onOpenChange}>
        Saved
      </Snackbar>,
    )
    expect(getByRole('status')).toHaveAttribute('data-slot', 'snackbar')
    expect(getByRole('status')).toHaveAttribute('aria-atomic', 'true')
    expect(getByText('Saved')).toBeInTheDocument()
    fireEvent.click(getByRole('button', { name: 'Close' }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(queryByRole('status')).toBeNull()
  })

  it('accepts a per-snackbar close label', () => {
    const { getByRole } = render(
      <Snackbar defaultOpen duration={0} closeLabel="Dismiss message">
        Saved
      </Snackbar>,
    )

    expect(getByRole('button', { name: 'Dismiss message' })).toBeInTheDocument()
  })

  it('puts the newest open snackbar in front, hides previews and keeps only the front interactive', () => {
    const { getByRole } = render(<SnackbarStack count={3} />)
    const [older, middle, newer] = snackbars()
    expect(older).toBeDefined()
    expect(middle).toBeDefined()
    expect(newer).toBeDefined()
    expect(older).toHaveTextContent('Message 1')
    expect(newer).toHaveTextContent('Message 3')
    expect(newer).toHaveAttribute('data-front', 'true')
    expect(newer).toHaveAttribute('data-stack-index', '0')
    expect(newer).toHaveAttribute('data-visible', 'true')
    expect(newer).not.toHaveAttribute('aria-hidden')
    expect(newer).not.toHaveAttribute('inert')
    expect(older).toHaveAttribute('data-front', 'false')
    expect(older).toHaveAttribute('data-stack-index', '2')
    expect(older).toHaveAttribute('aria-hidden', 'true')
    expect(older).toHaveAttribute('inert')
    expect(middle).toHaveAttribute('aria-hidden', 'true')
    expect(middle).toHaveAttribute('inert')
    expect(older?.style.getPropertyValue('--snackbar-index')).toBe('2')
    expect(getByRole('status')).toHaveTextContent('Message 3')
  })

  it('queues a fourth snackbar without a portal node and admits it after the sealed batch releases', () => {
    const { getByRole, queryByText } = render(<SnackbarStack count={4} />)
    expect(snackbars()).toHaveLength(3)
    expect(queryByText('Message 4')).toBeNull()

    fireEvent.click(
      within(snackbars().find((node) => node.textContent?.includes('Message 3'))!).getByRole('button', {
        name: 'Close',
      }),
    )
    expect(snackbars()).toHaveLength(2)
    expect(queryByText('Message 4')).toBeNull()

    fireEvent.click(
      within(snackbars().find((node) => node.textContent?.includes('Message 2'))!).getByRole('button', {
        name: 'Close',
      }),
    )
    expect(snackbars()).toHaveLength(1)
    expect(queryByText('Message 4')).toBeNull()

    fireEvent.click(
      within(snackbars().find((node) => node.textContent?.includes('Message 1'))!).getByRole('button', {
        name: 'Close',
      }),
    )
    expect(snackbars()).toHaveLength(1)
    expect(snackbars()[0]).toHaveTextContent('Message 4')
    expect(snackbars()[0]).toHaveAttribute('data-front', 'true')
    expect(getByRole('status')).toHaveTextContent('Message 4')
  })

  it('restacks the remaining snackbars after the front snackbar exits', () => {
    const { getByRole } = render(<SnackbarStack count={3} />)
    fireEvent.click(getByRole('button', { name: 'Close' }))
    const openItems = snackbars()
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

  it('keeps the closing card mounted and inert until its owned exit animation settles', async () => {
    render(<SnackbarStack count={3} />)
    const front = snackbars().find((item) => item.textContent?.includes('Message 3')) as HTMLElement
    const card = cardOf(front)
    const exit = deferred<Animation>()
    const animation = cardAnimation(card, exit.promise)
    mockAnimations(card, () => [animation])

    fireEvent.click(closeOf(front))

    const exiting = snackbars().find((item) => item.textContent?.includes('Message 3')) as HTMLElement
    expect(exiting).toBeInTheDocument()
    expect(exiting).toHaveAttribute('data-state', 'closed')
    expect(exiting).toHaveAttribute('data-front', 'true')
    expect(exiting).toHaveAttribute('data-stack-index', '0')
    expect(exiting).toHaveAttribute('aria-hidden', 'true')
    expect(exiting).toHaveAttribute('inert')
    expect(cardOf(exiting)).toHaveAttribute('data-state', 'closed')

    await resolveDeferred(exit, animation)
    expect(snackbars().some((item) => item.textContent?.includes('Message 3'))).toBe(false)
    const older = snackbars().find((item) => item.textContent?.includes('Message 1'))
    const newer = snackbars().find((item) => item.textContent?.includes('Message 2'))
    expect(newer).toHaveAttribute('data-front', 'true')
    expect(older).toHaveAttribute('data-stack-index', '1')
  })

  it('retains a retiring subset until every owned exit settles and compacts survivors once', async () => {
    function ClosingStack() {
      const [open, setOpen] = useState([true, true, true])
      return (
        <>
          <button type="button" onClick={() => setOpen([true, false, false])}>
            Close front two
          </button>
          {open.map((isOpen, index) => (
            <Snackbar key={index} open={isOpen} duration={0} onOpenChange={() => undefined}>
              {`Message ${index + 1}`}
            </Snackbar>
          ))}
        </>
      )
    }
    const { getByRole } = render(<ClosingStack />)
    const cards = snackbars().map(cardOf)
    const exits = cards.map(() => deferred<Animation>())
    const animations = cards.map((card, index) => cardAnimation(card, exits[index]!.promise))
    cards.forEach((card, index) => mockAnimations(card, () => [animations[index]!]))

    fireEvent.click(getByRole('button', { name: 'Close front two' }))
    expect(snackbars()).toHaveLength(3)
    expect(snackbars()[1]).toHaveAttribute('data-state', 'closed')
    expect(snackbars()[2]).toHaveAttribute('data-state', 'closed')

    await resolveDeferred(exits[2]!, animations[2]!)
    expect(snackbars()).toHaveLength(3)
    expect(snackbars()[1]).toHaveAttribute('data-state', 'closed')

    await resolveDeferred(exits[1]!, animations[1]!)
    expect(snackbars()).toHaveLength(1)
    expect(snackbars()[0]).toHaveTextContent('Message 1')
    expect(snackbars()[0]).toHaveAttribute('data-front', 'true')
    expect(snackbars()[0]).toHaveAttribute('data-stack-index', '0')
    expect(snackbars()[0]).not.toHaveAttribute('aria-hidden')
  })

  it('ignores unrelated, descendant, infinite and zero-duration animations when collecting exit ownership', () => {
    const { getByRole, queryByRole } = render(
      <Snackbar defaultOpen duration={0}>
        Saved
      </Snackbar>,
    )
    const root = getByRole('status')
    const card = cardOf(root)
    const child = document.createElement('span')
    card.append(child)
    const exit = deferred<Animation>()
    const unrelated = cardAnimation(card, exit.promise, { animationName: 'minis-float-out' })
    const descendant = cardAnimation(child, exit.promise)
    const infinite = cardAnimation(card, exit.promise, {
      effect: {
        target: card,
        pseudoElement: null,
        getComputedTiming: () => ({ duration: 160, iterations: Infinity, endTime: Infinity }),
      },
    })
    const zero = cardAnimation(card, exit.promise, {
      effect: {
        target: card,
        pseudoElement: null,
        getComputedTiming: () => ({ duration: 0, iterations: 1, endTime: 0 }),
      },
    })
    const pseudo = cardAnimation(card, exit.promise, {
      effect: {
        target: card,
        pseudoElement: '::before',
        getComputedTiming: () => ({ duration: 160, iterations: 1, endTime: 160 }),
      },
    })
    mockAnimations(card, () => [unrelated, descendant, infinite, zero, pseudo])

    fireEvent.click(closeOf(root))
    expect(queryByRole('status')).toBeNull()
  })

  it('cancels a paused owned exit and settles when its finished promise rejects', async () => {
    render(
      <Snackbar defaultOpen duration={0}>
        Saved
      </Snackbar>,
    )
    const root = snackbars()[0]!
    const card = cardOf(root)
    const exit = deferred<Animation>()
    const animation = cardAnimation(card, exit.promise, { playState: 'paused' })
    const cancel = vi.fn(() => {
      exit.reject(new Error('cancelled'))
    })
    Object.assign(animation, { cancel })
    mockAnimations(card, () => [animation])

    fireEvent.click(closeOf(root))
    expect(cancel).toHaveBeenCalledTimes(1)
    expect(root).toBeInTheDocument()

    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(snackbars()).toHaveLength(0)
  })

  it('awaits a replacement owned exit after the first exit is interrupted', async () => {
    render(
      <Snackbar defaultOpen duration={0}>
        Saved
      </Snackbar>,
    )
    const root = snackbars()[0]!
    const card = cardOf(root)
    const first = deferred<Animation>()
    const second = deferred<Animation>()
    const firstAnimation = cardAnimation(card, first.promise)
    const secondAnimation = cardAnimation(card, second.promise)
    let replaced = false
    mockAnimations(card, () => (replaced ? [firstAnimation, secondAnimation] : [firstAnimation]))

    fireEvent.click(closeOf(root))
    replaced = true
    ;(firstAnimation as unknown as { playState: string }).playState = 'finished'
    await resolveDeferred(first, firstAnimation)
    expect(snackbars()).toHaveLength(1)

    await resolveDeferred(second, secondAnimation)
    expect(snackbars()).toHaveLength(0)
  })

  it('keeps waiting for the owned exit when duration and motion change during close', async () => {
    function Changing({ open, exit }: { open: boolean; exit: number }) {
      return (
        <Snackbar open={open} duration={open ? 0 : 500} motion={{ exit }}>
          Saved
        </Snackbar>
      )
    }
    const { rerender } = render(<Changing open exit={160} />)
    const root = snackbars()[0]!
    const card = cardOf(root)
    const exit = deferred<Animation>()
    const animation = cardAnimation(card, exit.promise)
    mockAnimations(card, () => [animation])

    rerender(<Changing open={false} exit={160} />)
    expect(snackbars()).toHaveLength(1)
    rerender(<Changing open={false} exit={300} />)
    expect(snackbars()).toHaveLength(1)
    expect(snackbars()[0]).toHaveAttribute('data-state', 'closed')

    await resolveDeferred(exit, animation)
    expect(snackbars()).toHaveLength(0)
  })

  it('ignores survivor stack transitions when releasing a closing card', () => {
    render(
      <Snackbar defaultOpen duration={0}>
        Saved
      </Snackbar>,
    )
    const root = snackbars()[0]!
    const card = cardOf(root)
    const never = deferred<Animation>()
    const stackTransition = cardAnimation(root, never.promise, {
      animationName: 'minis-snackbar-restack',
      effect: {
        target: root,
        pseudoElement: null,
        getComputedTiming: () => ({ duration: 200, iterations: 1, endTime: 200 }),
      },
    })
    mockAnimations(root, () => [stackTransition])
    mockAnimations(card, () => [])

    fireEvent.click(closeOf(root))
    expect(snackbars()).toHaveLength(0)
  })

  it('keeps stack height tracking when the caller passes a ref', () => {
    let observed = 0
    class StubObserver {
      observe() {
        observed += 1
      }
      disconnect() {}
      unobserve() {}
    }
    vi.stubGlobal('ResizeObserver', StubObserver)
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
      act(() => {
        vi.advanceTimersByTime(1000)
      })
      expect(onOpenChange).toHaveBeenCalledTimes(1)
    } finally {
      vi.useRealTimers()
    }
  })

  it('resets the auto-close budget when duration changes', () => {
    vi.useFakeTimers()
    try {
      const onOpenChange = vi.fn()
      const { rerender } = render(
        <Snackbar defaultOpen duration={100} onOpenChange={onOpenChange}>
          Saved
        </Snackbar>,
      )
      act(() => {
        vi.advanceTimersByTime(40)
      })
      rerender(
        <Snackbar defaultOpen duration={300} onOpenChange={onOpenChange}>
          Saved
        </Snackbar>,
      )
      act(() => {
        vi.advanceTimersByTime(299)
      })
      expect(onOpenChange).not.toHaveBeenCalled()
      act(() => {
        vi.advanceTimersByTime(1)
      })
      expect(onOpenChange).toHaveBeenCalledWith(false)
      expect(onOpenChange).toHaveBeenCalledTimes(1)
    } finally {
      vi.useRealTimers()
    }
  })

  it('pauses remaining visible time on hover, focus and hidden document then resumes', () => {
    vi.useFakeTimers()
    const hiddenDescriptor = Object.getOwnPropertyDescriptor(document, 'hidden')
    try {
      const onOpenChange = vi.fn()
      render(
        <Snackbar defaultOpen duration={100} onOpenChange={onOpenChange}>
          Saved
        </Snackbar>,
      )
      const root = snackbars()[0]!
      const close = closeOf(root)

      act(() => {
        vi.advanceTimersByTime(30)
      })
      fireEvent.mouseEnter(root)
      act(() => {
        vi.advanceTimersByTime(200)
      })
      expect(onOpenChange).not.toHaveBeenCalled()
      fireEvent.mouseLeave(root)
      act(() => {
        vi.advanceTimersByTime(30)
      })
      expect(onOpenChange).not.toHaveBeenCalled()

      act(() => {
        close.focus()
      })
      act(() => {
        vi.advanceTimersByTime(200)
      })
      expect(onOpenChange).not.toHaveBeenCalled()

      act(() => {
        close.blur()
      })
      act(() => {
        vi.advanceTimersByTime(20)
      })
      expect(onOpenChange).not.toHaveBeenCalled()

      Object.defineProperty(document, 'hidden', { configurable: true, value: true })
      act(() => {
        document.dispatchEvent(new Event('visibilitychange'))
        vi.advanceTimersByTime(200)
      })
      expect(onOpenChange).not.toHaveBeenCalled()

      Object.defineProperty(document, 'hidden', { configurable: true, value: false })
      act(() => {
        document.dispatchEvent(new Event('visibilitychange'))
        vi.advanceTimersByTime(19)
      })
      expect(onOpenChange).not.toHaveBeenCalled()
      act(() => {
        vi.advanceTimersByTime(1)
      })
      expect(onOpenChange).toHaveBeenCalledTimes(1)
      expect(onOpenChange).toHaveBeenCalledWith(false)
    } finally {
      if (hiddenDescriptor) Object.defineProperty(document, 'hidden', hiddenDescriptor)
      else delete (document as unknown as { hidden?: boolean }).hidden
      vi.useRealTimers()
    }
  })

  it('refuses controlled close requests until the prop changes and does not repeat them', () => {
    const onOpenChange = vi.fn()
    const { rerender, queryByRole } = render(
      <Snackbar open duration={0} onOpenChange={onOpenChange}>
        Saved
      </Snackbar>,
    )
    const root = snackbars()[0]!
    fireEvent.click(closeOf(root))
    expect(onOpenChange).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(snackbars()[0]).toHaveAttribute('data-state', 'open')
    expect(snackbars()[0]).not.toHaveAttribute('inert')

    fireEvent.click(closeOf(root))
    expect(onOpenChange).toHaveBeenCalledTimes(1)

    rerender(
      <Snackbar open={false} duration={0} onOpenChange={onOpenChange}>
        Saved
      </Snackbar>,
    )
    expect(queryByRole('status')).toBeNull()
  })

  it('keeps a controlled card open when the timer close request is refused', () => {
    vi.useFakeTimers()
    try {
      const onOpenChange = vi.fn()
      render(
        <Snackbar open duration={100} onOpenChange={onOpenChange}>
          Saved
        </Snackbar>,
      )
      act(() => {
        vi.advanceTimersByTime(100)
      })
      expect(onOpenChange).toHaveBeenCalledTimes(1)
      expect(snackbars()).toHaveLength(1)
      expect(snackbars()[0]).toHaveAttribute('data-state', 'open')
      act(() => {
        vi.advanceTimersByTime(1000)
      })
      expect(onOpenChange).toHaveBeenCalledTimes(1)
    } finally {
      vi.useRealTimers()
    }
  })

  it('reopens a controlled card before its exit completes without reordering under the front', async () => {
    function ReopeningStack() {
      const [open, setOpen] = useState([true, true])
      return (
        <>
          {open.map((isOpen, index) => (
            <Snackbar
              key={index}
              open={isOpen}
              duration={0}
              onOpenChange={(next) =>
                setOpen((current) => current.map((value, item) => (item === index ? next : value)))
              }
            >
              {`Message ${index + 1}`}
            </Snackbar>
          ))}
          <button type="button" onClick={() => setOpen([false, true])}>
            Close message 1
          </button>
          <button type="button" onClick={() => setOpen([true, true])}>
            Reopen message 1
          </button>
        </>
      )
    }
    const { getByRole } = render(<ReopeningStack />)
    const first = snackbars().find((item) => item.textContent?.includes('Message 1')) as HTMLElement
    const card = cardOf(first)
    const exit = deferred<Animation>()
    const animation = cardAnimation(card, exit.promise)
    mockAnimations(card, () => [animation])

    fireEvent.click(getByRole('button', { name: 'Close message 1' }))
    expect(first).toHaveAttribute('data-state', 'closed')
    expect(first).toHaveAttribute('data-stack-index', '1')

    fireEvent.click(getByRole('button', { name: 'Reopen message 1' }))
    const reopened = snackbars().find((item) => item.textContent?.includes('Message 1')) as HTMLElement
    expect(reopened).toBe(first)
    expect(reopened).toHaveAttribute('data-state', 'open')
    expect(reopened).toHaveAttribute('data-stack-index', '1')

    await resolveDeferred(exit, animation)
    expect(snackbars().find((item) => item.textContent?.includes('Message 1'))).toBe(first)
    expect(reopened).toHaveAttribute('data-state', 'open')
  })

  it('treats a reopen after release as a new ticket behind the sealed batch', () => {
    function ReopeningStack() {
      const [open, setOpen] = useState([true, true])
      return (
        <>
          {open.map((isOpen, index) => (
            <Snackbar
              key={index}
              open={isOpen}
              duration={0}
              onOpenChange={(next) =>
                setOpen((current) => current.map((value, item) => (item === index ? next : value)))
              }
            >
              {`Message ${index + 1}`}
            </Snackbar>
          ))}
          <button type="button" onClick={() => setOpen([false, true])}>
            Close message 1
          </button>
          <button type="button" onClick={() => setOpen([true, true])}>
            Reopen message 1
          </button>
        </>
      )
    }
    const { getByRole } = render(<ReopeningStack />)
    fireEvent.click(getByRole('button', { name: 'Close message 1' }))
    expect(snackbars()).toHaveLength(1)

    fireEvent.click(getByRole('button', { name: 'Reopen message 1' }))
    expect(snackbars()).toHaveLength(1)
    expect(snackbars()[0]).toHaveTextContent('Message 2')
  })

  it('seals the batch when focus enters the front so later additions stay queued', () => {
    function SealingStack() {
      const [extra, setExtra] = useState(false)
      return (
        <>
          <Snackbar defaultOpen duration={0}>
            One
          </Snackbar>
          <Snackbar defaultOpen duration={0}>
            Two
          </Snackbar>
          {extra ? (
            <Snackbar defaultOpen duration={0}>
              Three
            </Snackbar>
          ) : null}
          <button type="button" onClick={() => setExtra(true)}>
            Add
          </button>
        </>
      )
    }
    render(<SealingStack />)
    const two = snackbars().find((item) => item.textContent?.includes('Two')) as HTMLElement
    const close = closeOf(two)
    act(() => {
      close.focus()
    })
    act(() => {
      close.blur()
    })
    fireEvent.click(document.querySelector('button[type="button"]') as HTMLElement)
    expect(snackbars()).toHaveLength(2)
    expect(document.body.textContent).not.toContain('Three')
  })

  it('dismisses a focused front once on Escape and stops propagation', () => {
    const onOpenChange = vi.fn()
    const parentKeyDown = vi.fn()
    render(
      <div onKeyDown={parentKeyDown}>
        <Snackbar open duration={0} onOpenChange={onOpenChange}>
          Saved
        </Snackbar>
      </div>,
    )
    const root = snackbars()[0]!
    const close = closeOf(root)
    act(() => {
      close.focus()
    })
    fireEvent.keyDown(close, { key: 'Escape' })
    expect(onOpenChange).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(parentKeyDown).not.toHaveBeenCalled()

    fireEvent.keyDown(close, { key: 'Escape' })
    expect(onOpenChange).toHaveBeenCalledTimes(1)
  })

  it('restores previously focused connected focus when dismissal removes card focus', () => {
    const { getByRole } = render(
      <>
        <button type="button">Before</button>
        <Snackbar defaultOpen duration={0}>
          Saved
        </Snackbar>
      </>,
    )
    const before = getByRole('button', { name: 'Before' })
    const close = getByRole('button', { name: 'Close' })
    act(() => {
      before.focus()
    })
    act(() => {
      fireEvent.focusIn(close, { relatedTarget: before })
      close.focus()
    })
    expect(document.activeElement).toBe(close)
    fireEvent.click(close)
    expect(document.activeElement).toBe(before)
  })

  it('does not steal focus moved elsewhere by an action', () => {
    const { getByRole } = render(
      <>
        <button type="button">Elsewhere</button>
        <Snackbar defaultOpen duration={0} action={<button type="button">Move focus</button>}>
          Saved
        </Snackbar>
      </>,
    )
    const elsewhere = getByRole('button', { name: 'Elsewhere' })
    const close = getByRole('button', { name: 'Close' })
    act(() => {
      fireEvent.focusIn(close, { relatedTarget: elsewhere })
      close.focus()
    })
    act(() => {
      elsewhere.focus()
    })
    fireEvent.click(close)
    expect(document.activeElement).toBe(elsewhere)
  })

  it('applies valid motion overrides over caller custom properties and ignores invalid values', () => {
    const { rerender } = render(
      <Snackbar
        defaultOpen
        duration={0}
        style={{ '--minis-snackbar-in-duration': '123ms', '--minis-snackbar-out-duration': '456ms' } as CSSProperties}
      >
        Saved
      </Snackbar>,
    )
    let root = snackbars()[0]!
    expect(root.style.getPropertyValue('--minis-snackbar-in-duration')).toBe('123ms')
    expect(root.style.getPropertyValue('--minis-snackbar-out-duration')).toBe('456ms')

    rerender(
      <Snackbar
        defaultOpen
        duration={0}
        motion={{ enter: 0, exit: 310, restack: 90 }}
        style={{ '--minis-snackbar-in-duration': '123ms', '--minis-snackbar-out-duration': '456ms' } as CSSProperties}
      >
        Saved
      </Snackbar>,
    )
    root = snackbars()[0]!
    expect(root.style.getPropertyValue('--minis-snackbar-in-duration')).toBe('0ms')
    expect(root.style.getPropertyValue('--minis-snackbar-out-duration')).toBe('310ms')
    expect(root.style.getPropertyValue('--minis-snackbar-restack-duration')).toBe('90ms')

    rerender(
      <Snackbar defaultOpen duration={0} motion={{ enter: -1, exit: Number.NaN, restack: Number.POSITIVE_INFINITY }}>
        Saved
      </Snackbar>,
    )
    root = snackbars()[0]!
    expect(root.style.getPropertyValue('--minis-snackbar-in-duration')).toBe('')
    expect(root.style.getPropertyValue('--minis-snackbar-out-duration')).toBe('')
    expect(root.style.getPropertyValue('--minis-snackbar-restack-duration')).toBe('')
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
  })

  it('stays inert and renders no portal node before placement', () => {
    const target = document.createElement('div')
    const { unmount } = render(
      <PortalContext value={target}>
        <Snackbar open duration={0}>
          Message
        </Snackbar>
      </PortalContext>,
    )
    expect(target.firstElementChild).toHaveAttribute('data-front', 'true')
    unmount()
    expect(target).toBeEmptyDOMElement()
  })

  it('registers exactly one entry under StrictMode', () => {
    render(
      <StrictMode>
        <Snackbar defaultOpen duration={0}>
          Saved
        </Snackbar>
      </StrictMode>,
    )
    expect(snackbars()).toHaveLength(1)
    expect(snackbars()[0]).toHaveAttribute('data-front', 'true')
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
