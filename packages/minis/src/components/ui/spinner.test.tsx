import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Spinner } from './spinner'

describe('Spinner', () => {
  it('exposes a status role with a default accessible name or custom content', () => {
    const { container, getByRole, rerender } = render(<Spinner />)
    expect(getByRole('status', { name: 'Loading' })).toBeInTheDocument()
    expect(container.querySelector('[data-slot="spinner"] svg')).not.toBeNull()

    rerender(<Spinner>Syncing</Spinner>)
    expect(getByRole('status')).toHaveTextContent('Syncing')
  })
})
