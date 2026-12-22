import type { Meta, StoryObj } from '@storybook/react-vite'
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table'

import { Table } from '@macrox-pro/minis'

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

const meta: Meta = {
  parameters: {
    docs: {
      description: {
        component:
          'Table composed with TanStack Table for rows and headers. The core stays table-library-agnostic; this story lives in the Storybook app because `@tanstack/react-table` is a demo-only dependency.',
      },
    },
  },
  title: 'Display/Table',
  component: Table,
  tags: ['!autodocs'],
}

export default meta

type Story = StoryObj

export const TanStack: Story = {
  render: () => <TableTanStackDemo />,
  parameters: {
    docs: {
      description: {
        story:
          'Header groups and rows come from `useReactTable` and render through `flexRender` into the same native Table. Nothing in the kit depends on TanStack Table.',
      },
    },
  },
}
