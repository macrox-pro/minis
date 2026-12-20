import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ActionSheet } from './action-sheet'

describe('ActionSheet', () => {
  it('opens a dialog with actions', () => {
    const onOpenChange = vi.fn()
    const { getByRole, getByText } = render(
      <ActionSheet defaultOpen onOpenChange={onOpenChange} title="Share">
        <button type="button">Copy</button>
      </ActionSheet>,
    )
    expect(getByRole('dialog')).toHaveAttribute('data-slot', 'action-sheet')
    fireEvent.click(getByText('Copy'))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})
