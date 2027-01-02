import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { MinisBackButtonBridge } from '../../navigation'
import { renderWithHostBack } from '../../testing/host-back'
import { Modal } from './modal'

type Deferred<T> = { promise: Promise<T>; resolve: (value: T) => void }

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((done) => {
    resolve = done
  })
  return { promise, resolve }
}

function dialogExitAnimation(node: HTMLElement, name: string, finished: Promise<unknown>) {
  return {
    effect: {
      target: node,
      pseudoElement: null,
      getComputedTiming: () => ({ duration: 310, iterations: 1, endTime: 310 }),
    },
    animationName: name,
    playState: 'running',
    finished,
    cancel: vi.fn(),
  } as unknown as Animation
}

function mockOwnedExitAnimation(node: HTMLElement, name: string, finished: Promise<unknown>) {
  let completed = false
  const animation = dialogExitAnimation(node, name, finished)
  const getAnimations = vi.fn(() => (completed ? [] : [animation]))
  Object.defineProperty(node, 'getAnimations', { configurable: true, value: getAnimations })

  return {
    complete() {
      completed = true
    },
    getAnimations,
  }
}

describe('Modal', () => {
  it('applies caller motion to both portal layers and waits for each owned exit', async () => {
    const backdropExit = deferred<Animation>()
    const dialogExit = deferred<Animation>()
    const { getByRole, queryByRole, rerender } = render(
      <Modal open motion={{ enter: 0, exit: 310 }} title="Confirm">
        Body
      </Modal>,
    )
    const dialog = getByRole('dialog')
    const backdrop = document.querySelector<HTMLElement>('[data-slot="modal-backdrop"]')
    expect(backdrop).not.toBeNull()
    expect(backdrop!.style.getPropertyValue('--minis-backdrop-in-duration')).toBe('0ms')
    expect(backdrop!.style.getPropertyValue('--minis-backdrop-out-duration')).toBe('310ms')
    expect(backdrop!.style.getPropertyValue('--minis-dialog-in-duration')).toBe('0ms')
    expect(dialog.style.getPropertyValue('--minis-dialog-out-duration')).toBe('310ms')
    const backdropAnimations = mockOwnedExitAnimation(backdrop!, 'minis-fade-out', backdropExit.promise)
    const surfaceAnimations = mockOwnedExitAnimation(dialog, 'minis-dialog-out', dialogExit.promise)

    rerender(
      <Modal open={false} motion={{ enter: 0, exit: 310 }} title="Confirm">
        Body
      </Modal>,
    )
    expect(dialog).toHaveAttribute('data-state', 'closed')
    expect(queryByRole('dialog')).toBe(dialog)
    await act(async () => {
      backdropAnimations.complete()
      backdropExit.resolve({} as Animation)
      await Promise.resolve()
    })
    expect(backdropAnimations.getAnimations).toHaveBeenCalledTimes(2)
    expect(queryByRole('dialog')).toBe(dialog)
    await act(async () => {
      surfaceAnimations.complete()
      dialogExit.resolve({} as Animation)
      await Promise.resolve()
    })
    expect(surfaceAnimations.getAnimations).toHaveBeenCalledTimes(2)
    expect(queryByRole('dialog')).toBeNull()
  })

  it('closes on Escape once', async () => {
    const onOpenChange = vi.fn()
    const { queryByRole, rerender } = render(
      <Modal open={false} onOpenChange={onOpenChange} title="Confirm">
        Body
      </Modal>,
    )
    expect(queryByRole('dialog')).toBeNull()

    rerender(
      <Modal open onOpenChange={onOpenChange} title="Confirm">
        Body
      </Modal>,
    )

    const dialog = await waitFor(() => {
      const el = queryByRole('dialog')
      expect(el).not.toBeNull()
      return el as HTMLElement
    })
    await waitFor(() => expect(dialog).toHaveFocus())

    fireEvent.keyDown(document, { key: 'Escape' })

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(onOpenChange).toHaveBeenCalledTimes(1)
  })

  it('traps focus inside', async () => {
    const { getByText, queryByRole } = render(
      <Modal open title="Confirm">
        <button type="button">First</button>
        <button type="button">Second</button>
      </Modal>,
    )
    const dialog = await waitFor(() => {
      const el = queryByRole('dialog')
      expect(el).not.toBeNull()
      return el as HTMLElement
    })
    await waitFor(() => expect(getByText('First')).toHaveFocus())

    fireEvent.keyDown(document.activeElement ?? dialog, { key: 'Tab' })
    fireEvent.keyDown(document.activeElement ?? dialog, { key: 'Tab' })

    expect(dialog.contains(document.activeElement)).toBe(true)
  })

  it('closes on backdrop press', async () => {
    const onOpenChange = vi.fn()
    render(
      <Modal open onOpenChange={onOpenChange} title="Confirm">
        Body
      </Modal>,
    )
    const backdrop = await waitFor(() => {
      const el = document.querySelector('[data-slot="modal-backdrop"]')
      expect(el).not.toBeNull()
      return el as HTMLElement
    })

    fireEvent.mouseDown(backdrop)

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
  })

  it('blocks Escape and backdrop dismissal when dismissible is false', async () => {
    const onOpenChange = vi.fn()
    const { getByRole } = render(
      <Modal defaultOpen dismissible={false} onOpenChange={onOpenChange} title="Required form">
        Body
      </Modal>,
    )
    const backdrop = document.querySelector('[data-slot="modal-backdrop"]') as HTMLElement

    fireEvent.keyDown(document, { key: 'Escape' })
    fireEvent.mouseDown(backdrop)

    expect(getByRole('dialog')).toBeInTheDocument()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('keeps explicit close buttons available while dismissible is false', async () => {
    function Shell() {
      const [open, setOpen] = useState(true)
      return (
        <Modal open={open} onOpenChange={setOpen} dismissible={false} title="Required form">
          <button type="button" onClick={() => setOpen(false)}>
            Save
          </button>
        </Modal>
      )
    }
    render(<Shell />)

    fireEvent.click(await screen.findByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('keeps host Back registered while locked and applies live dismissible changes', async () => {
    const onOpenChange = vi.fn()
    function Shell() {
      const [dismissible, setDismissible] = useState(false)
      return (
        <Modal defaultOpen dismissible={dismissible} onOpenChange={onOpenChange} title="Required form">
          <button type="button" onClick={() => setDismissible(true)}>
            Enable close
          </button>
        </Modal>
      )
    }
    const { counts, connect } = renderWithHostBack(<Shell />)
    await connect()
    expect(counts).toEqual({ acquisitions: 1, releases: 0 })

    fireEvent.click(await screen.findByTestId('host-back'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(counts).toEqual({ acquisitions: 1, releases: 0 })

    fireEvent.click(screen.getByRole('button', { name: 'Enable close' }))
    fireEvent.click(screen.getByTestId('host-back'))
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
    expect(counts).toEqual({ acquisitions: 1, releases: 1 })
  })

  it('applies a live dismissible change to Escape', () => {
    const onOpenChange = vi.fn()
    const { getByRole, rerender } = render(
      <Modal open dismissible={false} onOpenChange={onOpenChange} title="Required form">
        Body
      </Modal>,
    )

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onOpenChange).not.toHaveBeenCalled()

    rerender(
      <Modal open dismissible onOpenChange={onOpenChange} title="Required form">
        Body
      </Modal>,
    )
    fireEvent.keyDown(getByRole('dialog'), { key: 'Escape' })
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  })

  it('keeps nested host Back in LIFO order when the child is locked', async () => {
    const routerBack = vi.fn()
    function Shell() {
      const [outerOpen, setOuterOpen] = useState(true)
      const [innerOpen, setInnerOpen] = useState(true)
      return (
        <>
          <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/details', back: routerBack }} />
          <Modal open={outerOpen} onOpenChange={setOuterOpen} title="Outer">
            Outer
          </Modal>
          <Modal open={innerOpen} onOpenChange={setInnerOpen} dismissible={false} title="Inner">
            <button type="button" onClick={() => setInnerOpen(false)}>
              Close inner
            </button>
          </Modal>
        </>
      )
    }
    const { counts, connect } = renderWithHostBack(<Shell />)
    await connect()
    expect(counts.acquisitions).toBe(3)

    fireEvent.click(await screen.findByTestId('host-back'))
    expect(counts.releases).toBe(0)
    const openDialogs = () => document.querySelectorAll('[data-slot="modal"][data-state="open"]')
    expect(openDialogs()).toHaveLength(2)
    expect(routerBack).not.toHaveBeenCalled()

    const closeInner = Array.from(document.querySelectorAll('button')).find(
      (button) => button.textContent === 'Close inner',
    )
    expect(closeInner).not.toBeUndefined()
    fireEvent.click(closeInner as HTMLButtonElement)
    await waitFor(() => expect(counts.releases).toBe(1))
    await waitFor(() => expect(openDialogs()).toHaveLength(1))
    fireEvent.click(screen.getByTestId('host-back'))
    await waitFor(() => expect(counts.releases).toBe(2))
    await waitFor(() => expect(openDialogs()).toHaveLength(0))
    expect(routerBack).not.toHaveBeenCalled()
  })

  it('locks body scroll while open', async () => {
    const { queryByRole, unmount } = render(
      <Modal open title="Confirm">
        Body
      </Modal>,
    )
    await waitFor(() => {
      expect(queryByRole('dialog')).not.toBeNull()
      expect(document.body.style.overflow).toBe('hidden')
    })

    unmount()
    expect(document.body.style.overflow).not.toBe('hidden')
  })

  it('returns focus on close', async () => {
    function Shell() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open
          </button>
          <Modal open={open} onOpenChange={setOpen} title="Confirm">
            Body
          </Modal>
        </>
      )
    }
    const { getByText, queryByRole } = render(<Shell />)
    const trigger = getByText('Open')
    trigger.focus()
    fireEvent.click(trigger)

    await screen.findByRole('dialog')
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(queryByRole('dialog')).toBeNull(), { timeout: 1000 })
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('unmounts immediately when no owned exit animation exists', () => {
    const { getByRole, queryByRole, rerender } = render(
      <Modal open title="Confirm">
        Body
      </Modal>,
    )
    expect(getByRole('dialog')).toBeInTheDocument()

    rerender(
      <Modal open={false} title="Confirm">
        Body
      </Modal>,
    )

    expect(queryByRole('dialog')).toBeNull()
  })

  it('keeps the dialog open when the caller cancels Escape', () => {
    const change = vi.fn()
    const { getByRole } = render(
      <Modal open title="Edit" onOpenChange={change} onKeyDown={(e) => e.preventDefault()} />,
    )
    fireEvent.keyDown(getByRole('dialog'), { key: 'Escape' })
    expect(change).not.toHaveBeenCalled()
  })

  it('acquires host Back while open and releases immediately on close during exit presence', async () => {
    const onOpenChange = vi.fn()
    const { counts, connect, view } = renderWithHostBack(
      <Modal defaultOpen onOpenChange={onOpenChange} title="Confirm">
        Body
      </Modal>,
    )
    await connect()
    expect(counts).toEqual({ acquisitions: 1, releases: 0 })

    const dialogExit = deferred<Animation>()
    const backdropExit = deferred<Animation>()
    const dialog = screen.getByRole('dialog')
    const backdrop = document.querySelector<HTMLElement>('[data-slot="modal-backdrop"]')
    expect(backdrop).not.toBeNull()
    const backdropAnimations = mockOwnedExitAnimation(backdrop!, 'minis-fade-out', backdropExit.promise)
    const surfaceAnimations = mockOwnedExitAnimation(dialog, 'minis-dialog-out', dialogExit.promise)

    fireEvent.click(await screen.findByTestId('host-back'))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(counts).toEqual({ acquisitions: 1, releases: 1 })
    expect(dialog).toHaveAttribute('data-state', 'closed')
    expect(screen.getByRole('dialog')).toBe(dialog)
    expect(screen.queryByTestId('host-back')).toBeNull()

    await act(async () => {
      backdropAnimations.complete()
      backdropExit.resolve({} as Animation)
      await Promise.resolve()
    })
    expect(screen.getByRole('dialog')).toBe(dialog)

    await act(async () => {
      surfaceAnimations.complete()
      dialogExit.resolve({} as Animation)
      await Promise.resolve()
    })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(backdropAnimations.getAnimations).toHaveBeenCalledTimes(2)
    expect(surfaceAnimations.getAnimations).toHaveBeenCalledTimes(2)

    view.unmount()
    expect(counts).toEqual({ acquisitions: 1, releases: 1 })
  })

  it('keeps nested overlays and router Back in LIFO order', async () => {
    const routerBack = vi.fn()
    function Shell() {
      const [outerOpen, setOuterOpen] = useState(true)
      const [innerOpen, setInnerOpen] = useState(true)
      return (
        <>
          <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/details', back: routerBack }} />
          <Modal open={outerOpen} onOpenChange={setOuterOpen} title="Outer">
            Outer
          </Modal>
          <Modal open={innerOpen} onOpenChange={setInnerOpen} title="Inner">
            Inner
          </Modal>
        </>
      )
    }
    const { counts, connect } = renderWithHostBack(<Shell />)
    await connect()
    expect(counts.acquisitions).toBe(3)

    const openDialogs = () => document.querySelectorAll('[data-slot="modal"][data-state="open"]')
    fireEvent.click(await screen.findByTestId('host-back'))
    expect(counts.releases).toBe(1)
    await waitFor(() => expect(openDialogs()).toHaveLength(1))
    expect(openDialogs()[0]).toHaveTextContent('Outer')
    expect(routerBack).not.toHaveBeenCalled()

    fireEvent.click(screen.getByTestId('host-back'))
    expect(counts.releases).toBe(2)
    await waitFor(() => expect(openDialogs()).toHaveLength(0))
    expect(routerBack).not.toHaveBeenCalled()

    fireEvent.click(screen.getByTestId('host-back'))
    expect(routerBack).toHaveBeenCalledTimes(1)
  })
})
