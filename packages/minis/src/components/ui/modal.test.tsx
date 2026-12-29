import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { MinisBackButtonBridge } from '../../navigation'
import { renderWithHostBack } from '../../testing/host-back'
import { Modal } from './modal'

describe('Modal', () => {
  it('keeps long dialog content within a scrollable surface', () => {
    const { getByRole } = render(
      <Modal open title="Details">
        {'Long content '.repeat(500)}
      </Modal>,
    )
    expect(getByRole('dialog')).toHaveClass('max-h-full', 'overflow-y-auto')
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

    await waitFor(() => expect(queryByRole('dialog')).not.toBeNull())
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(queryByRole('dialog')).toBeNull(), { timeout: 1000 })
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('uses a dark blurred backdrop', async () => {
    render(
      <Modal open title="Confirm">
        Body
      </Modal>,
    )
    const backdrop = await waitFor(() => {
      const el = document.querySelector('[data-slot="modal-backdrop"]')
      expect(el).not.toBeNull()
      return el as HTMLElement
    })

    expect(backdrop.className).toContain('bg-black/50')
    expect(backdrop.className).toContain('backdrop-blur-sm')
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

    fireEvent.click(await screen.findByTestId('host-back'))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(counts).toEqual({ acquisitions: 1, releases: 1 })
    expect(screen.getByRole('dialog')).toHaveAttribute('data-state', 'closed')
    expect(screen.queryByTestId('host-back')).toBeNull()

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
