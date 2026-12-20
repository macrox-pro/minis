import { fireEvent, render, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Tooltip } from './tooltip'

describe('Tooltip', () => {
  it('shows content on trigger focus', async () => {
    const { getByRole, queryByRole } = render(<Tooltip trigger={<button type="button">Info</button>} content="Hint" />)
    expect(queryByRole('tooltip')).toBeNull()
    fireEvent.focus(getByRole('button', { name: 'Info' }))
    await waitFor(() => {
      expect(getByRole('tooltip')).toHaveTextContent('Hint')
    })
  })
})
