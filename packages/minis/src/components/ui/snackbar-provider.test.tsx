import { act, fireEvent, render, renderHook, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { StrictMode, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useSnackbar } from '../../hooks/use-snackbar'
import { PortalContext } from '../../primitives/portal'
import { Snackbar } from './snackbar'
import { SnackbarProvider } from './snackbar-provider'
import type { SnackbarProviderProps } from './snackbar-provider'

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

function cardAnimation(card: HTMLElement, finished: Promise<unknown>) {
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
  } as unknown as Animation
}

function mockAnimations(card: HTMLElement, getAnimations: () => Animation[]) {
  Object.defineProperty(card, 'getAnimations', { configurable: true, value: getAnimations })
}

function snackbars() {
  return [...document.querySelectorAll<HTMLElement>('[data-slot="snackbar"]')]
}

function frontSnackbar() {
  return document.querySelector<HTMLElement>('[data-slot="snackbar"][data-front="true"]')
}

function cardOf(snackbar: HTMLElement) {
  return snackbar.querySelector('[data-slot="snackbar-card"]') as HTMLElement
}

function closeOf(snackbar: HTMLElement) {
  return snackbar.querySelector('[data-slot="snackbar-close"]') as HTMLElement
}

async function settle<T>(item: Deferred<T>, value: T) {
  await act(async () => {
    item.resolve(value)
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()
  })
}

function setupProvider(props: Omit<SnackbarProviderProps, 'children'> = {}) {
  return renderHook(() => useSnackbar(), {
    wrapper: ({ children }: { children: ReactNode }) => <SnackbarProvider {...props}>{children}</SnackbarProvider>,
  })
}

type Controller = ReturnType<typeof useSnackbar>

function Capture({ controllerRef }: { controllerRef: { current: Controller | null } }) {
  const controller = useSnackbar()
  useLayoutEffect(() => {
    controllerRef.current = controller
  }, [controller, controllerRef])
  return null
}

function EarlyLayoutAdd({ content }: { content: string }) {
  const controller = useSnackbar()
  const added = useRef(false)
  useLayoutEffect(() => {
    if (added.current) return
    added.current = true
    controller.add({ content, duration: 0 })
  }, [content, controller])
  return null
}

function Controls({ prefix }: { prefix: string }) {
  const controller = useSnackbar()
  const count = useRef(0)
  const ids = useRef<string[]>([])
  return (
    <>
      <button
        type="button"
        onClick={() => {
          count.current += 1
          ids.current.push(controller.add({ content: `${prefix}${count.current}`, duration: 0 }))
        }}
      >
        {`Add ${prefix}`}
      </button>
      <button type="button" onClick={() => controller.clear()}>
        {`Clear ${prefix}`}
      </button>
      <button type="button" onClick={() => controller.dismiss(ids.current.at(-1) ?? '')}>
        {`Dismiss last ${prefix}`}
      </button>
      <button type="button" onClick={() => controller.dismiss('not-mine')}>
        {`Dismiss foreign ${prefix}`}
      </button>
    </>
  )
}

describe('SnackbarProvider', () => {
  it('renders children without a wrapper and adds provider-owned snackbars with slots', () => {
    const { container, getByRole, getByText } = render(
      <SnackbarProvider closeLabel="Dismiss notification">
        <Controls prefix="A" />
      </SnackbarProvider>,
    )
    expect(container.firstElementChild?.tagName).toBe('BUTTON')
    fireEvent.click(getByRole('button', { name: 'Add A' }))
    expect(getByText('A1')).toBeInTheDocument()
    const status = frontSnackbar()!
    expect(status).toHaveAttribute('data-slot', 'snackbar')
    expect(within(status).getByRole('button', { name: 'Dismiss notification' })).toBeInTheDocument()
    fireEvent.click(closeOf(status))
    expect(snackbars()).toHaveLength(0)
  })

  it('renders before and action slots and supports Escape dismissal', () => {
    const action = vi.fn()
    const { result } = setupProvider()
    act(() => {
      result.current.add({
        content: 'Saved',
        before: <span data-testid="before">!</span>,
        action: (
          <button type="button" onClick={action}>
            Undo
          </button>
        ),
      })
    })
    const status = frontSnackbar()!
    expect(within(status).getByTestId('before')).toBeInTheDocument()
    const undo = within(status).getByRole('button', { name: 'Undo' })
    fireEvent.click(undo)
    expect(action).toHaveBeenCalledTimes(1)
    const close = closeOf(status)
    act(() => {
      close.focus()
    })
    fireEvent.keyDown(close, { key: 'Escape' })
    expect(snackbars()).toHaveLength(0)
  })

  it('resolves per-add duration over provider duration and treats 0 as persistent', () => {
    vi.useFakeTimers()
    try {
      const { result, unmount } = setupProvider({ duration: 100 })

      act(() => {
        result.current.add({ content: 'Default' })
      })
      expect(frontSnackbar()).toHaveTextContent('Default')
      act(() => {
        vi.advanceTimersByTime(99)
      })
      expect(snackbars()).toHaveLength(1)
      act(() => {
        vi.advanceTimersByTime(1)
      })
      expect(snackbars()).toHaveLength(0)

      act(() => {
        result.current.add({ content: 'Longer', duration: 250 })
      })
      act(() => {
        vi.advanceTimersByTime(200)
      })
      expect(snackbars()).toHaveLength(1)
      act(() => {
        vi.advanceTimersByTime(50)
      })
      expect(snackbars()).toHaveLength(0)

      act(() => {
        result.current.add({ content: 'Persistent', duration: 0 })
      })
      act(() => {
        vi.advanceTimersByTime(5000)
      })
      expect(frontSnackbar()).toHaveTextContent('Persistent')
      unmount()
    } finally {
      vi.useRealTimers()
    }
  })

  it('falls back to the provider duration and Close label for invalid or omitted values', () => {
    vi.useFakeTimers()
    try {
      const { result } = setupProvider({ duration: 80, closeLabel: 'Provider close' })
      act(() => {
        result.current.add({ content: 'Invalid duration', duration: -5 })
      })
      const status = frontSnackbar()!
      expect(within(status).getByRole('button', { name: 'Provider close' })).toBeInTheDocument()
      act(() => {
        vi.advanceTimersByTime(80)
      })
      expect(snackbars()).toHaveLength(0)
    } finally {
      vi.useRealTimers()
    }
  })

  it('uses per-add close label over provider and default labels', () => {
    const { result } = setupProvider({ closeLabel: 'Provider close' })
    act(() => {
      result.current.add({ content: 'Custom', closeLabel: 'Custom close' })
    })
    const status = frontSnackbar()!
    expect(within(status).getByRole('button', { name: 'Custom close' })).toBeInTheDocument()
  })

  it('keeps provider commands scoped and ignores unknown or foreign ids', () => {
    const { getByRole, getByText, queryByText } = render(
      <>
        <SnackbarProvider>
          <Controls prefix="A" />
        </SnackbarProvider>
        <SnackbarProvider>
          <Controls prefix="B" />
        </SnackbarProvider>
      </>,
    )
    fireEvent.click(getByRole('button', { name: 'Add A' }))
    fireEvent.click(getByRole('button', { name: 'Add B' }))
    expect(getByText('A1')).toBeInTheDocument()
    expect(getByText('B1')).toBeInTheDocument()
    expect(snackbars()).toHaveLength(2)

    fireEvent.click(getByRole('button', { name: 'Dismiss foreign A' }))
    expect(snackbars()).toHaveLength(2)
    fireEvent.click(getByRole('button', { name: 'Dismiss last A' }))
    expect(queryByText('A1')).toBeNull()
    expect(getByText('B1')).toBeInTheDocument()

    fireEvent.click(getByRole('button', { name: 'Dismiss last A' }))
    expect(snackbars()).toHaveLength(1)
    fireEvent.click(getByRole('button', { name: 'Clear B' }))
    expect(snackbars()).toHaveLength(0)
  })

  it('arbitrates one sealed FIFO batch across providers and standalone snackbars', () => {
    const { getByRole } = render(
      <>
        <SnackbarProvider>
          <Controls prefix="A" />
        </SnackbarProvider>
        <SnackbarProvider>
          <Controls prefix="B" />
        </SnackbarProvider>
        <StandaloneToggle />
      </>,
    )
    for (let index = 0; index < 3; index += 1) fireEvent.click(getByRole('button', { name: 'Add A' }))
    expect(snackbars()).toHaveLength(3)
    expect(frontSnackbar()).toHaveTextContent('A3')

    for (let index = 0; index < 3; index += 1) fireEvent.click(getByRole('button', { name: 'Add B' }))
    fireEvent.click(getByRole('button', { name: 'Open standalone' }))
    expect(snackbars()).toHaveLength(3)
    expect(snackbars().some((node) => node.textContent?.includes('B1'))).toBe(false)
    expect(snackbars().some((node) => node.textContent?.includes('S1'))).toBe(false)

    const seen: string[] = []
    const recordFront = () => {
      const front = frontSnackbar()
      seen.push((front?.querySelector('[data-slot="snackbar-content"]')?.textContent ?? '').trim())
    }
    recordFront()
    for (let count = 0; count < 6; count += 1) {
      const front = frontSnackbar()!
      fireEvent.click(closeOf(front))
      recordFront()
    }
    expect(seen).toEqual(['A3', 'A2', 'A1', 'B3', 'B2', 'B1', 'S1'])
    expect(snackbars()).toHaveLength(1)
  })

  it('seals on focus across providers and keeps later additions queued until release', () => {
    const { getByRole, queryByText } = render(
      <>
        <SnackbarProvider>
          <Controls prefix="A" />
        </SnackbarProvider>
        <SnackbarProvider>
          <Controls prefix="B" />
        </SnackbarProvider>
      </>,
    )
    fireEvent.click(getByRole('button', { name: 'Add A' }))
    const close = closeOf(frontSnackbar()!)
    act(() => {
      close.focus()
    })
    act(() => {
      close.blur()
    })
    fireEvent.click(getByRole('button', { name: 'Add B' }))
    expect(snackbars()).toHaveLength(1)
    expect(queryByText('B1')).toBeNull()

    fireEvent.click(closeOf(frontSnackbar()!))
    expect(snackbars()).toHaveLength(1)
    expect(frontSnackbar()).toHaveTextContent('B1')
  })

  it('queues a fourth card until the sealed batch releases and drops dismissed queued cards', () => {
    const ids: string[] = []
    const { result } = setupProvider()
    act(() => {
      for (let index = 1; index <= 4; index += 1) {
        ids.push(result.current.add({ content: `Message ${index}`, duration: 0 }))
      }
    })
    expect(snackbars()).toHaveLength(3)
    expect(document.body.textContent).not.toContain('Message 4')

    act(() => {
      result.current.dismiss(ids[3]!)
    })
    expect(document.body.textContent).not.toContain('Message 4')

    for (let index = 0; index < 3; index += 1) {
      fireEvent.click(closeOf(frontSnackbar()!))
    }
    expect(snackbars()).toHaveLength(0)
    expect(document.body.textContent).not.toContain('Message 4')
  })

  it('pauses the front countdown on hover, focus and hidden document then resumes remaining time', () => {
    vi.useFakeTimers()
    const hiddenDescriptor = Object.getOwnPropertyDescriptor(document, 'hidden')
    try {
      const { result } = setupProvider()
      act(() => {
        result.current.add({ content: 'Timed', duration: 100 })
      })
      const status = frontSnackbar()!
      const close = closeOf(status)
      act(() => {
        vi.advanceTimersByTime(30)
      })
      fireEvent.mouseEnter(status)
      act(() => {
        vi.advanceTimersByTime(200)
      })
      expect(snackbars()).toHaveLength(1)
      fireEvent.mouseLeave(status)
      act(() => {
        vi.advanceTimersByTime(20)
      })
      act(() => {
        close.focus()
      })
      act(() => {
        vi.advanceTimersByTime(200)
      })
      expect(snackbars()).toHaveLength(1)
      act(() => {
        close.blur()
      })
      act(() => {
        vi.advanceTimersByTime(10)
      })
      Object.defineProperty(document, 'hidden', { configurable: true, value: true })
      act(() => {
        document.dispatchEvent(new Event('visibilitychange'))
        vi.advanceTimersByTime(200)
      })
      expect(snackbars()).toHaveLength(1)
      Object.defineProperty(document, 'hidden', { configurable: true, value: false })
      act(() => {
        document.dispatchEvent(new Event('visibilitychange'))
        vi.advanceTimersByTime(39)
      })
      expect(snackbars()).toHaveLength(1)
      act(() => {
        vi.advanceTimersByTime(1)
      })
      expect(snackbars()).toHaveLength(0)
    } finally {
      if (hiddenDescriptor) Object.defineProperty(document, 'hidden', hiddenDescriptor)
      else delete (document as unknown as { hidden?: boolean }).hidden
      vi.useRealTimers()
    }
  })

  it('pauses the remaining budget of a demoted front and resumes it on promotion', () => {
    vi.useFakeTimers()
    try {
      const { result } = setupProvider()
      act(() => {
        result.current.add({ content: 'First', duration: 100 })
      })
      act(() => {
        vi.advanceTimersByTime(30)
      })
      act(() => {
        result.current.add({ content: 'Second', duration: 50 })
      })
      expect(frontSnackbar()).toHaveTextContent('Second')
      act(() => {
        vi.advanceTimersByTime(50)
      })
      expect(snackbars()).toHaveLength(1)
      expect(frontSnackbar()).toHaveTextContent('First')
      act(() => {
        vi.advanceTimersByTime(69)
      })
      expect(snackbars()).toHaveLength(1)
      act(() => {
        vi.advanceTimersByTime(1)
      })
      expect(snackbars()).toHaveLength(0)
    } finally {
      vi.useRealTimers()
    }
  })

  it('seals an unsealed batch on the first dismissal so later additions wait for the survivor', () => {
    const { result } = setupProvider()
    act(() => {
      result.current.add({ content: 'One', duration: 0 })
      result.current.add({ content: 'Two', duration: 0 })
    })
    expect(snackbars()).toHaveLength(2)
    fireEvent.click(closeOf(frontSnackbar()!))
    expect(snackbars()).toHaveLength(1)
    expect(frontSnackbar()).toHaveTextContent('One')

    act(() => {
      result.current.add({ content: 'Three', duration: 0 })
    })
    expect(snackbars()).toHaveLength(1)
    expect(document.body.textContent).not.toContain('Three')

    fireEvent.click(closeOf(frontSnackbar()!))
    expect(snackbars()).toHaveLength(1)
    expect(frontSnackbar()).toHaveTextContent('Three')
  })

  it('retains cleared cards until every owned exit settles and admits new additions afterwards', async () => {
    const { getByRole } = render(
      <SnackbarProvider>
        <Controls prefix="A" />
      </SnackbarProvider>,
    )
    fireEvent.click(getByRole('button', { name: 'Add A' }))
    fireEvent.click(getByRole('button', { name: 'Add A' }))
    const twoCards = snackbars().map(cardOf)
    const exits = twoCards.map(() => deferred<Animation>())
    const animations = twoCards.map((card, index) => cardAnimation(card, exits[index]!.promise))
    twoCards.forEach((card, index) => mockAnimations(card, () => [animations[index]!]))

    fireEvent.click(getByRole('button', { name: 'Clear A' }))
    expect(snackbars()).toHaveLength(2)
    expect(snackbars().every((node) => node.getAttribute('data-state') === 'closed')).toBe(true)

    fireEvent.click(getByRole('button', { name: 'Add A' }))
    expect(snackbars()).toHaveLength(2)

    await settle(exits[0]!, animations[0]!)
    expect(snackbars()).toHaveLength(2)

    await act(async () => {
      exits[1]!.reject(new Error('cancelled'))
      await Promise.resolve()
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(snackbars()).toHaveLength(1)
    expect(frontSnackbar()).toHaveTextContent('A3')
  })

  it('snapshots add motion over provider motion and ignores provider motion for standalone snackbars', () => {
    const { result } = renderHook(() => useSnackbar(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <SnackbarProvider motion={{ enter: 100, exit: 200, restack: 300 }}>
          {children}
          <Snackbar defaultOpen duration={0}>
            Standalone
          </Snackbar>
        </SnackbarProvider>
      ),
    })
    const standalone = snackbars().find((node) => node.textContent?.includes('Standalone'))!
    expect(standalone.style.getPropertyValue('--minis-snackbar-in-duration')).toBe('')
    expect(standalone.style.getPropertyValue('--minis-snackbar-out-duration')).toBe('')
    expect(standalone.style.getPropertyValue('--minis-snackbar-restack-duration')).toBe('')

    act(() => {
      result.current.add({ content: 'Add override', motion: { exit: 50, restack: 0 } })
    })
    const overridden = snackbars().find((node) => node.textContent?.includes('Add override'))!
    expect(overridden.style.getPropertyValue('--minis-snackbar-in-duration')).toBe('100ms')
    expect(overridden.style.getPropertyValue('--minis-snackbar-out-duration')).toBe('50ms')
    expect(overridden.style.getPropertyValue('--minis-snackbar-restack-duration')).toBe('0ms')

    act(() => {
      result.current.add({ content: 'Provider fallback', motion: { enter: -1 } })
    })
    const fallback = snackbars().find((node) => node.textContent?.includes('Provider fallback'))!
    expect(fallback.style.getPropertyValue('--minis-snackbar-in-duration')).toBe('100ms')
    expect(fallback.style.getPropertyValue('--minis-snackbar-out-duration')).toBe('200ms')
    expect(fallback.style.getPropertyValue('--minis-snackbar-restack-duration')).toBe('300ms')
  })

  it('ignores stale commands after unmount without orphan entries, timers or listeners blocking a sibling provider', () => {
    vi.useFakeTimers()
    const containerA = document.createElement('div')
    const containerB = document.createElement('div')
    document.body.append(containerA, containerB)
    const rootA = createRoot(containerA)
    const rootB = createRoot(containerB)
    const captureA: { current: Controller | null } = { current: null }
    const captureB: { current: Controller | null } = { current: null }
    try {
      flushSync(() => {
        rootA.render(
          <SnackbarProvider>
            <Capture controllerRef={captureA} />
          </SnackbarProvider>,
        )
      })
      const stale = captureA.current
      expect(stale).not.toBeNull()
      flushSync(() => rootA.unmount())
      expect(snackbars()).toHaveLength(0)

      const addListener = vi.spyOn(document, 'addEventListener')
      const staleIds = [
        stale!.add({ content: 'Stale one' }),
        stale!.add({ content: 'Stale two' }),
        stale!.add({ content: 'Stale three' }),
      ]
      expect(staleIds.every((id) => typeof id === 'string' && id.length > 0)).toBe(true)
      expect(new Set(staleIds).size).toBe(3)
      expect(snackbars()).toHaveLength(0)
      expect(vi.getTimerCount()).toBe(0)
      expect(addListener.mock.calls.filter(([type]) => type === 'visibilitychange')).toHaveLength(0)

      flushSync(() => {
        rootB.render(
          <SnackbarProvider>
            <Capture controllerRef={captureB} />
          </SnackbarProvider>,
        )
      })
      const fresh = captureB.current!
      let freshId = ''
      flushSync(() => {
        freshId = fresh.add({ content: 'Fresh', duration: 0 })
      })
      expect(frontSnackbar()).toHaveTextContent('Fresh')
      expect(freshId).toEqual(expect.any(String))

      flushSync(() => {
        stale!.dismiss(staleIds[0]!)
        stale!.dismiss(freshId)
        stale!.clear()
        fresh.dismiss(staleIds[1]!)
        fresh.dismiss(staleIds[2]!)
      })
      expect(frontSnackbar()).toHaveTextContent('Fresh')
      expect(snackbars()).toHaveLength(1)
    } finally {
      flushSync(() => {
        rootA.unmount()
        rootB.unmount()
      })
      containerA.remove()
      containerB.remove()
      vi.useRealTimers()
    }
  })

  it('keeps early child layout additions and stays duplicate-free through StrictMode replay', () => {
    const plain = render(
      <SnackbarProvider>
        <EarlyLayoutAdd content="Early layout" />
      </SnackbarProvider>,
    )
    expect(frontSnackbar()).toHaveTextContent('Early layout')
    plain.unmount()

    const strict = render(
      <StrictMode>
        <SnackbarProvider>
          <EarlyLayoutAdd content="Strict early layout" />
        </SnackbarProvider>
      </StrictMode>,
    )
    expect(snackbars()).toHaveLength(1)
    expect(frontSnackbar()).toHaveTextContent('Strict early layout')
    strict.unmount()
  })

  it('releases provider records and timers on unmount and stays duplicate-free in StrictMode', () => {
    vi.useFakeTimers()
    try {
      const view = render(
        <StrictMode>
          <SnackbarProvider>
            <Controls prefix="A" />
          </SnackbarProvider>
        </StrictMode>,
      )
      fireEvent.click(within(view.container).getByRole('button', { name: 'Add A' }))
      expect(snackbars()).toHaveLength(1)
      view.unmount()
      expect(snackbars()).toHaveLength(0)
      act(() => {
        vi.advanceTimersByTime(5000)
      })
      expect(snackbars()).toHaveLength(0)
    } finally {
      vi.useRealTimers()
    }
  })

  it('migrates provider records to a new portal target once', () => {
    function Harness() {
      return <Controls prefix="A" />
    }
    const first = document.createElement('div')
    const second = document.createElement('div')
    const { getByRole, rerender } = render(
      <PortalContext value={first}>
        <SnackbarProvider>
          <Harness />
        </SnackbarProvider>
      </PortalContext>,
    )
    fireEvent.click(getByRole('button', { name: 'Add A' }))
    expect(first.querySelectorAll('[data-slot="snackbar"]')).toHaveLength(1)

    rerender(
      <PortalContext value={second}>
        <SnackbarProvider>
          <Harness />
        </SnackbarProvider>
      </PortalContext>,
    )
    expect(first.querySelectorAll('[data-slot="snackbar"]')).toHaveLength(0)
    const migrated = second.querySelectorAll<HTMLElement>('[data-slot="snackbar"]')
    expect(migrated).toHaveLength(1)
    expect(migrated[0]).toHaveAttribute('data-front', 'true')
    expect(migrated[0]).toHaveTextContent('A1')
  })

  it('clears only open records and keeps records added after clear', () => {
    const { result } = setupProvider()
    act(() => {
      result.current.add({ content: 'Old', duration: 0 })
    })
    act(() => {
      result.current.clear()
      result.current.add({ content: 'Fresh', duration: 0 })
    })
    expect(snackbars()).toHaveLength(1)
    expect(frontSnackbar()).toHaveTextContent('Fresh')
  })

  it('renders children on the server without a DOM wrapper or portal', () => {
    const markup = renderToString(
      <SnackbarProvider>
        <span>Child</span>
      </SnackbarProvider>,
    )
    expect(markup).toBe('<span>Child</span>')
  })

  it('rejects a missing content option and unknown provider props at type level', () => {
    function Probe() {
      const controller = useSnackbar()
      // @ts-expect-error content is required for every added snackbar
      controller.add({ duration: 100 })
      return (
        // @ts-expect-error position is not part of the provider contract
        <SnackbarProvider position="top" />
      )
    }
    expect(typeof Probe).toBe('function')
  })
})

function StandaloneToggle() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open standalone
      </button>
      <Snackbar open={open} onOpenChange={setOpen} duration={0}>
        S1
      </Snackbar>
    </>
  )
}
