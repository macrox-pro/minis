import type { Meta, StoryObj } from '@storybook/react-vite'

import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table'
import { Table } from '@macrox-pro/minis'
import { desc } from '../src/story'

const meta: Meta<typeof Table> = {
  parameters: {
    docs: {
      description: {
        component:
          'Table styles a native table with border rows, unit-3 cell padding, and a muted caption. The element stays a plain table: compose the caption, header, body and footer with native elements. Wrap wide tables in a scroll container.',
      },
    },
  },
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
  parameters: desc(
    'A native table with a caption, a header row, and two body rows. Header cells are left-aligned and bolder; body cells carry a bottom border.',
  ),
}

export const WithoutCaption: Story = {
  render: (args) => (
    <Table {...args}>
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
      </tbody>
    </Table>
  ),
  parameters: desc('Without a caption the table starts at the header row.'),
}

export const WithFooter: Story = {
  render: (args) => (
    <Table {...args}>
      <caption>Orders</caption>
      <thead>
        <tr>
          <th>Item</th>
          <th>Count</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Cable</td>
          <td>12</td>
        </tr>
        <tr>
          <td>Adapter</td>
          <td>7</td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <td>Total</td>
          <td>19</td>
        </tr>
      </tfoot>
    </Table>
  ),
  parameters: desc(
    'A native `tfoot` renders last, under the body. The kit styles caption, th, and td; the footer cells are plain td cells with the usual bottom border.',
  ),
}

export const ManyColumns: Story = {
  render: (args) => (
    <div className="max-w-sm overflow-x-auto" role="region" aria-label="Orders" tabIndex={0}>
      <Table {...args}>
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Status</th>
            <th>Carrier</th>
            <th>Weight</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1042</td>
            <td>Ada Lovelace</td>
            <td>Shipped</td>
            <td>Express</td>
            <td>1.2 kg</td>
            <td>$48.00</td>
          </tr>
          <tr>
            <td>1043</td>
            <td>Linus Torvalds</td>
            <td>Packed</td>
            <td>Standard</td>
            <td>0.4 kg</td>
            <td>$12.50</td>
          </tr>
        </tbody>
      </Table>
    </div>
  ),
  parameters: desc(
    'The focusable wrapper uses `overflow-x-auto` so wide rows scroll locally. The browser calculates column widths.',
  ),
}

type Person = { name: string; role: string }

const data: Person[] = [
  { name: 'Ada', role: 'Engineer' },
  { name: 'Linus', role: 'Maintainer' },
]

const columns: ColumnDef<Person>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'role', header: 'Role' },
]

function TableTanStackDemo() {
  // TanStack Table returns mutable getters; React Compiler skips this demo.
  // oxlint-disable-next-line react/incompatible-library
  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() })

  return (
    <Table>
      <thead>
        {table.getHeaderGroups().map((group) => (
          <tr key={group.id}>
            {group.headers.map((header) => (
              <th key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</th>
            ))}
          </tr>
        ))}
      </thead>
      <tbody>
        {table.getRowModel().rows.map((row) => (
          <tr key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </Table>
  )
}

export const TanStack: Story = {
  tags: ['!autodocs'],
  render: () => <TableTanStackDemo />,
  name: 'TanStack',
  parameters: desc(
    'Header groups and rows come from `useReactTable` and render through `flexRender` into the same native Table. Nothing in the kit depends on TanStack Table.',
  ),
}
