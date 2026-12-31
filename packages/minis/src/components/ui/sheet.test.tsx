import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { renderWithHostBack } from '../../testing/host-back'
import { Sheet } from './sheet'

describe('Sheet', () => {
  it('closes on Escape once', async () => {
    const onOpenChange = vi.fn()
    const { getByRole } = render(
      <Sheet defaultOpen onOpenChange={onOpenChange} title="Filters">
        Body
      </Sheet>,
    )
    const dialog = getByRole('dialog')
    expect(dialog).toHaveAttribute('data-slot', 'sheet')
    await waitFor(() => expect(dialog).toHaveFocus())

    fireEvent.keyDown(document, { key: 'Escape' })

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(onOpenChange).toHaveBeenCalledTimes(1)
  })

  it('closes on backdrop press and locks body scroll', async () => {
    const onOpenChange = vi.fn()
    render(
      <Sheet defaultOpen onOpenChange={onOpenChange} title="Filters">
        Body
      </Sheet>,
    )
    expect(document.body.style.overflow).toBe('hidden')

    const backdrop = document.querySelector('[data-slot="sheet-backdrop"]') as HTMLElement
    fireEvent.mouseDown(backdrop)

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
  })

  it('blocks implicit dismissal when dismissible is false', () => {
    const onOpenChange = vi.fn()
    const { getByRole } = render(
      <Sheet defaultOpen dismissible={false} onOpenChange={onOpenChange} title="Required form">
        Body
      </Sheet>,
    )
    const backdrop = document.querySelector('[data-slot="sheet-backdrop"]') as HTMLElement

    fireEvent.keyDown(document, { key: 'Escape' })
    fireEvent.mouseDown(backdrop)

    expect(getByRole('dialog')).toBeInTheDocument()
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(document.body.style.overflow).toBe('hidden')
  })

  it('traps focus inside', async () => {
    const { getByRole, getByText } = render(
      <Sheet defaultOpen title="Filters">
        <button type="button">Apply</button>
      </Sheet>,
    )
    const dialog = getByRole('dialog')
    await waitFor(() => expect(getByText('Apply')).toHaveFocus())

    fireEvent.keyDown(document.activeElement ?? dialog, { key: 'Tab' })

    expect(dialog.contains(document.activeElement)).toBe(true)
  })

  it('includes safe area in the final surface padding', () => {
    const { getByRole } = render(<Sheet open title="Actions" />)
    expect(getByRole('dialog')).toHaveClass('pb-[calc(var(--minis-space-5)+var(--minis-safe-bottom))]')
  })

  it('acquires host Back once while open and releases on close', async () => {
    const onOpenChange = vi.fn()
    const { counts, connect } = renderWithHostBack(
      <Sheet defaultOpen onOpenChange={onOpenChange} title="Filters">
        Body
      </Sheet>,
    )
    await connect()
    expect(counts).toEqual({ acquisitions: 1, releases: 0 })

    fireEvent.click(await screen.findByTestId('host-back'))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(counts.releases).toBe(1)
    expect(screen.queryByTestId('host-back')).toBeNull()
  })
})
