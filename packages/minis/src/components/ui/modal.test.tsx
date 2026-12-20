import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Modal } from './modal'

describe('Modal', () => {
  it('opens a dialog and closes on Escape', () => {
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
    const dialog = queryByRole('dialog')
    expect(dialog).toHaveAttribute('data-slot', 'modal')
    expect(dialog).toHaveTextContent('Body')
    expect(dialog).toHaveFocus()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('uses a dark blurred backdrop', () => {
    const { container } = render(
      <Modal open title="Confirm">
        Body
      </Modal>,
    )
    const backdrop = document.querySelector('[data-slot="modal-backdrop"]')
    expect(backdrop?.className).toContain('bg-black/50')
    expect(backdrop?.className).toContain('backdrop-blur-sm')
    expect(container).toBeTruthy()
  })
})
