import { fireEvent, render, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Popover } from './popover'

describe('Popover', () => {
  it('opens from the trigger and closes on Escape', async () => {
    const { getByRole, queryByRole } = render(<Popover trigger={<button type="button">Open</button>}>Panel</Popover>)
    expect(queryByRole('dialog')).toBeNull()
    fireEvent.click(getByRole('button', { name: 'Open' }))
    await waitFor(() => {
      expect(getByRole('dialog')).toHaveAttribute('data-slot', 'popover')
    })
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => {
      expect(queryByRole('dialog')).toBeNull()
    })
  })
})
