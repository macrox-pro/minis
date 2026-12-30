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
})
