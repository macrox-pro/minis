import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Button, MinisPortal, MinisProvider, Modal } from './index'

describe('standalone root package', () => {
  it('renders UI components, pure provider, portals, and overlays without unibridge', async () => {
    render(
      <MinisProvider colorScheme="light" accent="#2563eb">
        <Button>Action</Button>
        <MinisPortal>
          <span data-testid="portaled">Portal</span>
        </MinisPortal>
        <Modal open title="Standalone">
          Body
        </Modal>
      </MinisProvider>,
    )

    expect(screen.getByText('Action')).toBeInTheDocument()
    expect(screen.getByTestId('portaled').closest('[data-minis-portal-root]')).not.toBeNull()
    await waitFor(() => expect(screen.getByRole('dialog', { name: 'Standalone' })).toBeInTheDocument())
  })
})
