import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Progress } from './progress'

describe('Progress', () => {
  it('bounds rendered step markers while preserving accessible values', () => {
    const { container, getByRole } = render(<Progress variant="steps" max={1_000_000} value={250_000} />)
    expect(container.querySelectorAll('[data-slot="progress-step"]')).toHaveLength(100)
    const bar = getByRole('progressbar', { name: 'Progress' })
    expect(bar).toHaveAttribute('aria-valuemax', '1000000')
    expect(bar).toHaveAttribute('aria-valuenow', '250000')
  })

  it('uses a default name, honors an explicit label, and normalizes invalid numbers', () => {
    const { getByRole, rerender } = render(<Progress value={25} />)
    expect(getByRole('progressbar', { name: 'Progress' })).toBeInTheDocument()

    rerender(<Progress value={25} aria-label="Upload" />)
    expect(getByRole('progressbar', { name: 'Upload' })).toBeInTheDocument()

    rerender(<Progress value={Number.NaN} max={Number.POSITIVE_INFINITY} />)
    const bar = getByRole('progressbar')
    expect(bar).toHaveAttribute('aria-valuenow', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '100')
  })
})
