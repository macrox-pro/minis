import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Banner } from './banner'

describe('Banner', () => {
  it('closes through an accessible Close button', () => {
    const onClose = vi.fn()
    const { getByRole } = render(<Banner onClose={onClose}>Action</Banner>)
    const close = getByRole('button', { name: 'Close' })
    expect(close).toHaveAttribute('data-slot', 'banner-close')
    fireEvent.click(close)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('accepts a per-banner close label', () => {
    const { getByRole } = render(<Banner closeLabel="Dismiss notice" onClose={() => {}} />)

    expect(getByRole('button', { name: 'Dismiss notice' })).toHaveAttribute('data-slot', 'banner-close')
  })
})
