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

  it('closes through an icon button named Close', () => {
    const onOpenChange = vi.fn()
    const { getByRole } = render(
      <Snackbar defaultOpen duration={0} onOpenChange={onOpenChange}>
        Saved
      </Snackbar>,
    )
    const close = getByRole('button', { name: 'Close' })

    expect(close).toHaveAttribute('data-slot', 'snackbar-close')
    expect(close.querySelector('svg')).not.toBeNull()
    expect(getByRole('status').className).toContain('shadow-(--minis-shadow-overlay)')

    fireEvent.click(close)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})
