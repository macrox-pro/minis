import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { renderWithHostBack } from '../../testing/host-back'
import { Popover } from './popover'

describe('Popover', () => {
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
    expect(getByRole('dialog').querySelector('[data-slot="popover-content"]')).toHaveAttribute('data-state', 'closed')
    await waitFor(() => expect(queryByRole('dialog')).toBeNull())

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
