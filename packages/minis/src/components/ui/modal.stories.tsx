import type { Meta, StoryObj } from '@storybook/react-vite'

import { Modal } from './modal'

const meta: Meta<typeof Modal> = {
  title: 'Overlays/Modal',
  component: Modal,
  args: { children: 'Modal' },
}

export default meta

type Story = StoryObj<typeof Modal>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
