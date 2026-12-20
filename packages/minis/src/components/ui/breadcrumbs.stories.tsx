import type { Meta, StoryObj } from '@storybook/react-vite'

import { Breadcrumbs } from './breadcrumbs'
import { Link } from './link'

const meta: Meta<typeof Breadcrumbs> = {
  title: 'Navigation/Breadcrumbs',
  component: Breadcrumbs,
}

export default meta

type Story = StoryObj<typeof Breadcrumbs>

export const Default: Story = {
  render: (args) => (
    <Breadcrumbs {...args}>
      <Link href="#home">Home</Link>
      <span>/</span>
      <Link href="#docs">Docs</Link>
      <span>/</span>
      <span>Catalog</span>
    </Breadcrumbs>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
