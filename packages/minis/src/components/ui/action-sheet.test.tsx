import { fireEvent, render, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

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
    const { getByRole, getByText } = render(
      <ActionSheet defaultOpen onOpenChange={onOpenChange} title="Share">
        <button type="button">Copy</button>
      </ActionSheet>,
    )
    await waitFor(() => expect(getByRole('dialog')).not.toBeNull())

    fireEvent.mouseDown(getByText('Copy'))
    expect(onOpenChange).not.toHaveBeenCalled()

    const backdrop = document.querySelector('[data-slot="action-sheet-backdrop"]') as HTMLElement
    fireEvent.mouseDown(backdrop)
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
  })
  it('includes safe area in the final surface padding', () => {
    const { getByRole } = render(<ActionSheet open title="Actions" />)
    expect(getByRole('dialog')).toHaveClass('pb-[calc(var(--minis-space-4)+var(--minis-safe-bottom))]')
  })

  it('renders the shared bottom dialog base on the surface', () => {
    const { getByRole } = render(<ActionSheet open title="Actions" />)
    expect(getByRole('dialog')).toHaveClass(
      'flex flex-col gap-space-2 rounded-t-surface border border-border bg-surface shadow-overlay outline-none',
    )
  })
})
