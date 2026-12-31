import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { renderWithHostBack } from '../../testing/host-back'
import { ActionSheet } from './action-sheet'

describe('ActionSheet', () => {
  it('closes on Escape once', async () => {
    const onOpenChange = vi.fn()
    const { getByRole, getByText } = render(
      <ActionSheet defaultOpen onOpenChange={onOpenChange} title="Share">
        <button type="button">Copy</button>
      </ActionSheet>,
    )
    const dialog = getByRole('dialog')
    expect(dialog).toHaveAttribute('data-slot', 'action-sheet')
    await waitFor(() => expect(getByText('Copy')).toHaveFocus())

    fireEvent.keyDown(document, { key: 'Escape' })

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(onOpenChange).toHaveBeenCalledTimes(1)
  })

  it('closes on backdrop press and keeps action clicks inside', async () => {
    const onOpenChange = vi.fn()
    const { getByText } = render(
      <ActionSheet defaultOpen onOpenChange={onOpenChange} title="Share">
        <button type="button">Copy</button>
      </ActionSheet>,
    )
    fireEvent.mouseDown(getByText('Copy'))
    expect(onOpenChange).not.toHaveBeenCalled()

    const backdrop = document.querySelector('[data-slot="action-sheet-backdrop"]') as HTMLElement
    fireEvent.mouseDown(backdrop)
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
  })

  it('blocks implicit dismissal when dismissible is false', () => {
    const onOpenChange = vi.fn()
    const { getByRole } = render(
      <ActionSheet defaultOpen dismissible={false} onOpenChange={onOpenChange} title="Required action">
        Copy
      </ActionSheet>,
    )
    const backdrop = document.querySelector('[data-slot="action-sheet-backdrop"]') as HTMLElement

    fireEvent.keyDown(document, { key: 'Escape' })
    fireEvent.mouseDown(backdrop)

    expect(getByRole('dialog')).toBeInTheDocument()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('includes safe area in the final surface padding', () => {
    const { getByRole } = render(<ActionSheet open title="Actions" />)
    expect(getByRole('dialog')).toHaveClass('pb-[calc(var(--minis-space-4)+var(--minis-safe-bottom))]')
  })

  it('acquires host Back once while open and releases on close', async () => {
    const onOpenChange = vi.fn()
    const { counts, connect } = renderWithHostBack(
      <ActionSheet defaultOpen onOpenChange={onOpenChange} title="Share">
        Copy
      </ActionSheet>,
    )
    await connect()
    expect(counts).toEqual({ acquisitions: 1, releases: 0 })

    fireEvent.click(await screen.findByTestId('host-back'))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(counts.releases).toBe(1)
    expect(screen.queryByTestId('host-back')).toBeNull()
  })
})
