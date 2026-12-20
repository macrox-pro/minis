import type { Meta, StoryObj } from '@storybook/react-vite'

import { Table } from './table'

const meta: Meta<typeof Table> = {
  title: 'Display/Table',
  component: Table,
}

export default meta

type Story = StoryObj<typeof Table>

export const Default: Story = {
  render: (args) => (
    <Table {...args}>
      <caption>Team</caption>
      <thead>
        <tr>
          <th>Name</th>
          <th>Role</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Ada</td>
          <td>Engineer</td>
        </tr>
        <tr>
          <td>Linus</td>
          <td>Maintainer</td>
        </tr>
      </tbody>
    </Table>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
