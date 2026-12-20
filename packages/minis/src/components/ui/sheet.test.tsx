import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Sheet } from './sheet'

describe('Sheet', () => {
  it('opens a dialog and closes from the backdrop', () => {
    const onOpenChange = vi.fn()
    const { getByRole } = render(
      <Sheet defaultOpen onOpenChange={onOpenChange} title="Filters">
        Body
      </Sheet>,
    )
    expect(getByRole('dialog')).toHaveAttribute('data-slot', 'sheet')
    fireEvent.click(document.querySelector('[data-slot="sheet-backdrop"]') as HTMLElement)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})
