import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Snackbar } from './snackbar'

describe('Snackbar', () => {
  it('shows a status message and closes', () => {
    const onOpenChange = vi.fn()
    const { getByRole, getByText } = render(
      <Snackbar defaultOpen duration={0} onOpenChange={onOpenChange}>
        Saved
      </Snackbar>,
    )
    expect(getByRole('status')).toHaveAttribute('data-slot', 'snackbar')
    expect(getByText('Saved')).toBeInTheDocument()
    fireEvent.click(getByRole('button', { name: 'Close' }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('renders the before slot', () => {
    const { getByRole } = render(
      <Snackbar defaultOpen duration={0} before="Done">
        Saved
      </Snackbar>,
    )
    expect(getByRole('status').querySelector('[data-slot="snackbar-before"]')).toHaveTextContent('Done')
  })
})
