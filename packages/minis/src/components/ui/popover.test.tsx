import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { renderWithHostBack } from '../../testing/host-back'
import { Popover } from './popover'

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

function floatExitAnimation(node: HTMLElement, finished: Promise<unknown>) {
  return {
    effect: {
      target: node,
      pseudoElement: null,
      getComputedTiming: () => ({ duration: 120, iterations: 1, endTime: 120 }),
    },
    animationName: 'minis-float-out',
    playState: 'running',
    finished,
    cancel: vi.fn(),
  } as unknown as Animation
}

describe('Popover', () => {
  it('applies validated caller motion durations to the actual portal root', async () => {
    const { getByRole } = render(
      <Popover defaultOpen motion={{ enter: 0, exit: 420 }} trigger={<button type="button">Open</button>}>
        Panel
      </Popover>,
    )
    const popover = await screen.findByRole('dialog')
    await act(async () => {})
    expect(popover.style.getPropertyValue('--minis-float-in-duration')).toBe('0ms')
    expect(popover.style.getPropertyValue('--minis-float-out-duration')).toBe('420ms')
    expect(getByRole('button', { name: 'Open' })).toHaveAttribute('aria-expanded', 'true')
  })

  it('opens and closes once from the trigger, Escape, and outside press', async () => {
    const onOpenChange = vi.fn()
    const { getByRole, queryByRole } = render(
      <Popover trigger={<button type="button">Open</button>} onOpenChange={onOpenChange}>
        Panel
      </Popover>,
    )
    expect(queryByRole('dialog')).toBeNull()

    fireEvent.click(getByRole('button', { name: 'Open' }))
    const dialog = await screen.findByRole('dialog')
    await act(async () => {})
    expect(dialog).toHaveAttribute('data-slot', 'popover')
    expect(dialog.querySelector('[data-slot="popover-content"]')).toHaveAttribute('data-state', 'open')

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(queryByRole('dialog')).toBeNull()

    fireEvent.click(getByRole('button', { name: 'Open' }))
    await screen.findByRole('dialog')
    await act(async () => {})
    fireEvent.pointerDown(document.body)
    await waitFor(() => expect(queryByRole('dialog')).toBeNull())

    expect(onOpenChange).toHaveBeenCalledTimes(4)
    expect(onOpenChange).toHaveBeenNthCalledWith(1, true)
    expect(onOpenChange).toHaveBeenNthCalledWith(2, false)
  })

  it('keeps the positioning transform on the outer element', async () => {
    const { getByRole } = render(
      <Popover trigger={<button type="button">Open</button>} placement="top">
        Panel
      </Popover>,
    )
    fireEvent.click(getByRole('button', { name: 'Open' }))
    const popover = await screen.findByRole('dialog')
    await act(async () => {})

    expect(popover).toHaveAttribute('data-slot', 'popover')
    expect(popover.style.transform).toMatch(/translate/)
    expect(popover).toHaveAttribute('data-placement', 'top')
    expect(popover.querySelector('[data-slot="popover-content"]')).toHaveClass('minis-motion-float')
  })

  it('blocks Escape and outside press when dismissible is false', async () => {
    const onOpenChange = vi.fn()
    render(
      <Popover
        trigger={<button type="button">Open locked popover</button>}
        defaultOpen
        dismissible={false}
        onOpenChange={onOpenChange}
      >
        Panel
      </Popover>,
    )
    const dialog = await screen.findByRole('dialog')
    await act(async () => {})

    fireEvent.keyDown(document, { key: 'Escape' })
    fireEvent.pointerDown(document.body)

    expect(dialog).toBeInTheDocument()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('allows focus to leave without dismissing while dismissible is false', async () => {
    const onOpenChange = vi.fn()
    const { getByRole } = render(
      <>
        <button type="button">Outside one</button>
        <Popover
          trigger={<button type="button">Open focus popover</button>}
          defaultOpen
          dismissible={false}
          onOpenChange={onOpenChange}
        >
          <button type="button">Inside</button>
        </Popover>
      </>,
    )
    await screen.findByRole('dialog')
    await act(async () => {})

    fireEvent.focusOut(getByRole('button', { name: 'Inside' }), {
      relatedTarget: getByRole('button', { name: 'Outside one' }),
    })
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('applies live dismissible changes to Escape', async () => {
    const onOpenChange = vi.fn()
    const { getByRole, rerender } = render(
      <>
        <Popover
          trigger={<button type="button">Open focus popover</button>}
          defaultOpen
          dismissible={false}
          onOpenChange={onOpenChange}
        >
          Panel
        </Popover>
      </>,
    )
    await screen.findByRole('dialog')
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onOpenChange).not.toHaveBeenCalled()

    rerender(
      <Popover
        trigger={<button type="button">Open focus popover</button>}
        defaultOpen
        dismissible
        onOpenChange={onOpenChange}
      >
        Panel
      </Popover>,
    )
    fireEvent.keyDown(getByRole('dialog'), { key: 'Escape' })

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
  })

  it('keeps the trigger as an explicit close control while locked', async () => {
    render(
      <Popover trigger={<button type="button">Toggle locked popover</button>} dismissible={false}>
        Panel
      </Popover>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Toggle locked popover' }))
    await screen.findByRole('dialog')
    fireEvent.click(screen.getByRole('button', { name: 'Toggle locked popover' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('keeps host Back registered and consumed while locked', async () => {
    const onOpenChange = vi.fn()
    function Shell() {
      const [dismissible, setDismissible] = useState(false)
      return (
        <Popover
          trigger={<button type="button">Open host-back popover</button>}
          defaultOpen
          dismissible={dismissible}
          onOpenChange={onOpenChange}
        >
          <button type="button" onClick={() => setDismissible(true)}>
            Enable close
          </button>
        </Popover>
      )
    }
    const { counts, connect } = renderWithHostBack(<Shell />)
    await connect()
    await screen.findByRole('dialog')
    expect(counts).toEqual({ acquisitions: 1, releases: 0 })

    fireEvent.click(await screen.findByTestId('host-back'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(counts).toEqual({ acquisitions: 1, releases: 0 })

    fireEvent.click(screen.getByRole('button', { name: 'Enable close' }))
    fireEvent.click(screen.getByTestId('host-back'))
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(counts).toEqual({ acquisitions: 1, releases: 1 })
  })
  it('respects a cancelled trigger click', () => {
    const change = vi.fn()
    const { getByRole } = render(
      <Popover
        trigger={
          <button type="button" onClick={(e) => e.preventDefault()}>
            Open
          </button>
        }
        onOpenChange={change}
      >
        Panel
      </Popover>,
    )
    fireEvent.click(getByRole('button'))
    expect(change).not.toHaveBeenCalled()
  })

  it('positions fixed for sticky triggers and absolute for page-flow triggers', async () => {
    const sticky = render(
      <div style={{ position: 'sticky', top: 0 }}>
        <Popover trigger={<button type="button">Sticky trigger</button>}>Sticky panel</Popover>
      </div>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Sticky trigger' }))
    const stickyPopover = await screen.findByRole('dialog')
    await act(async () => {})
    expect(stickyPopover.style.position).toBe('fixed')
    sticky.unmount()

    render(<Popover trigger={<button type="button">Flow trigger</button>}>Flow panel</Popover>)
    fireEvent.click(screen.getByRole('button', { name: 'Flow trigger' }))
    const flowPopover = await screen.findByRole('dialog')
    await act(async () => {})
    expect(flowPopover.style.position).toBe('absolute')
  })

  it('stays arrowless and keeps the animated content surface independent of the tooltip arrow', async () => {
    render(
      <Popover trigger={<button type="button">Open</button>} defaultOpen>
        Panel
      </Popover>,
    )
    const dialog = await screen.findByRole('dialog')
    await act(async () => {})
    const content = dialog.querySelector('[data-slot="popover-content"]')
    expect(dialog.querySelector('[data-slot="popover-arrow"]')).toBeNull()
    expect(content).toHaveClass('minis-motion-float')
    expect(content).not.toHaveClass('relative')
    expect(dialog.style.transform).toMatch(/translate/)
  })

  it('retains the dialog until its owned exit animation settles', async () => {
    render(
      <Popover trigger={<button type="button">Open</button>} defaultOpen>
        Panel
      </Popover>,
    )
    const dialog = await screen.findByRole('dialog')
    await act(async () => {})
    const content = dialog.querySelector('[data-slot="popover-content"]') as HTMLElement
    const exit = deferred<Animation>()
    const animation = floatExitAnimation(content, exit.promise)
    Object.defineProperty(content, 'getAnimations', { configurable: true, value: () => [animation] })

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.getByRole('dialog')).toBe(dialog)
    expect(dialog.querySelector('[data-slot="popover-content"]')).toHaveAttribute('data-state', 'closed')

    await act(async () => {
      exit.resolve(animation)
      await Promise.resolve()
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('ignores unrelated descendant and infinite animations while closing', async () => {
    render(
      <Popover trigger={<button type="button">Open</button>} defaultOpen>
        <span data-testid="child">Panel</span>
      </Popover>,
    )
    const dialog = await screen.findByRole('dialog')
    await act(async () => {})
    const content = dialog.querySelector('[data-slot="popover-content"]') as HTMLElement
    const child = screen.getByTestId('child')
    const pending = deferred<Animation>()
    const unrelated = floatExitAnimation(child, pending.promise)
    const infinite = floatExitAnimation(content, pending.promise)
    infinite.effect = {
      target: content,
      pseudoElement: null,
      getComputedTiming: () => ({ duration: 120, iterations: Infinity, endTime: Infinity }),
    } as unknown as KeyframeEffect
    Object.defineProperty(content, 'getAnimations', {
      configurable: true,
      value: () => [unrelated, infinite],
    })

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('acquires host Back while open, closes from it, and releases', async () => {
    const onOpenChange = vi.fn()
    const { counts, connect } = renderWithHostBack(
      <Popover trigger={<button type="button">Open</button>} onOpenChange={onOpenChange}>
        Panel
      </Popover>,
    )
    await connect()
    expect(counts.acquisitions).toBe(0)

    fireEvent.click(screen.getByRole('button', { name: 'Open' }))
    const dialog = await screen.findByRole('dialog')
    await act(async () => {})
    expect(dialog).toHaveAttribute('data-slot', 'popover')
    expect(counts.acquisitions).toBe(1)

    fireEvent.click(await screen.findByTestId('host-back'))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(counts.releases).toBe(1)
    expect(screen.queryByTestId('host-back')).toBeNull()
  })
})
