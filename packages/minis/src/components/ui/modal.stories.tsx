import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Modal } from './modal'

const meta: Meta<typeof Modal> = {
  title: 'Overlays/Modal',
  component: Modal,
}

export default meta

type Story = StoryObj<typeof Modal>

export const Default: Story = {
  render: (args) => (
    <Modal {...args}>
      <h2>Confirm</h2>
      <p>In-tree modal surface.</p>
      <Button>Close</Button>
    </Modal>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
