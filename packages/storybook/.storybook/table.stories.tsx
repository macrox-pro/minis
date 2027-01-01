import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
} from '@tanstack/react-table'
import { Button, Checkbox, Input, Placeholder, Skeleton, Stack, Table, TableFooter, TableHead } from '@macrox-pro/minis'
import { useState } from 'react'
import { desc } from '../src/story'

const meta: Meta<typeof Table> = {
  parameters: {
    docs: {
      description: {
        component:
          'Table styles a native table with border rows, unit-3 cell padding, and a muted caption. `TableHead` adds a native `th` (`scope="col"` by default) with controlled sort and filter controls; its `labels` prop overrides filter, clear, done, and active-filter text. `TableFooter` styles a native `tfoot` summary row; the table stays presentational and the app owns sorting and filtering state. Wrap wide tables in a named, focusable scroll region.',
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
    'A native `tfoot` stays supported with the plain native cell styling. Use `TableFooter` for the styled summary surface used in the interactive stories.',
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

// Normative caller-owned state example (ADR 0029, amendment #66/#75). No SDK
// state hook is exported; apps can bind this state to Minis TableHead controls
// or TanStack Table with manualSorting and manualFiltering enabled.
type Atom = string | number | boolean
type Filter = Atom | readonly Atom[]
type TableRow = Record<string, Atom | null>
type TableState = {
  sorting: { id: string; desc: boolean }[]
  filters: Partial<Record<string, Filter>>
}
type TableColumnId = 'name' | 'score' | 'active'

const initialTableState: TableState = { sorting: [], filters: {} }

const isClear = (value: Filter | undefined) =>
  value === undefined || value === '' || (Array.isArray(value) && value.length === 0)

function cycleSort(state: TableState, id: string): TableState {
  const active = state.sorting[0]
  return {
    ...state,
    sorting: active?.id !== id ? [{ id, desc: false }] : active.desc ? [] : [{ id, desc: true }],
  }
}

function changeFilter(state: TableState, id: string, value: Filter): TableState {
  const filters = { ...state.filters }
  if (isClear(value)) delete filters[id]
  else filters[id] = value
  return { ...state, filters }
}

function tableRows(source: readonly TableRow[], state: TableState, locale: string): TableRow[] {
  const terms = Object.entries(state.filters).filter(([, value]) => !isClear(value))
  const result = source.filter((row) =>
    terms.every(([id, value]) => {
      const cell = row[id]
      if (value === undefined) return true
      if (cell == null) return false
      if (typeof value === 'string') {
        return typeof cell === 'string' && cell.toLocaleLowerCase(locale).includes(value.toLocaleLowerCase(locale))
      }
      return Array.isArray(value) ? value.includes(cell) : cell === value
    }),
  )
  const sort = state.sorting[0]
  if (sort == null) return result
  const { id, desc: descending } = sort
  const collator = new Intl.Collator(locale, { usage: 'sort' })
  return result.toSorted((first, second) => {
    const x = first[id]
    const y = second[id]
    if (x == null || y == null) return Number(x == null) - Number(y == null)
    const diff = typeof x === 'string' ? collator.compare(x, String(y)) : Number(x) - Number(y)
    return descending ? -diff : diff
  })
}

const tableSource: TableRow[] = [
  { name: 'Ada', score: 10, active: true },
  { name: 'Linus', score: 2, active: false },
  { name: 'Grace', score: 7, active: true },
  { name: 'Zero', score: 0, active: false },
  { name: 'Null A', score: null, active: null },
  { name: 'Null B', score: null, active: null },
]

function activeChoices(value: Filter | undefined): readonly boolean[] {
  return Array.isArray(value) ? value.filter((choice): choice is boolean => typeof choice === 'boolean') : []
}

function NameFilter({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  return <Input aria-label="Name contains" value={value} onChange={(event) => onChange(event.target.value)} />
}

function ScoreFilter({ value, onChange }: { value: number | ''; onChange: (next: number | '') => void }) {
  return (
    <Input
      aria-label="Exact score"
      inputMode="numeric"
      value={value === '' ? '' : String(value)}
      onChange={(event) => {
        const raw = event.target.value
        if (raw === '') {
          onChange('')
          return
        }
        const next = Number(raw)
        onChange(Number.isFinite(next) ? next : '')
      }}
    />
  )
}

function ActiveFilter({ value, onChange }: { value: readonly boolean[]; onChange: (next: boolean[]) => void }) {
  const toggle = (choice: boolean, checked: boolean) => {
    const next = checked
      ? value.includes(choice)
        ? [...value]
        : [...value, choice]
      : value.filter((item) => item !== choice)
    onChange(next)
  }
  return (
    <div className="flex flex-col gap-space-2">
      <label className="flex items-center gap-space-2">
        <Checkbox checked={value.includes(true)} onChange={(event) => toggle(true, event.target.checked)} />
        Active
      </label>
      <label className="flex items-center gap-space-2">
        <Checkbox checked={value.includes(false)} onChange={(event) => toggle(false, event.target.checked)} />
        Inactive
      </label>
    </div>
  )
}

function tableHeadProps(
  id: TableColumnId,
  state: TableState,
  setState: (update: (current: TableState) => TableState) => void,
) {
  const value = state.filters[id]
  const active = !isClear(value)
  const onClear = () => setState((current) => changeFilter(current, id, ''))
  const labels: Record<TableColumnId, string> = { name: 'Name', score: 'Score', active: 'Active' }
  const children =
    id === 'name' ? (
      <NameFilter
        value={typeof value === 'string' ? value : ''}
        onChange={(next) => setState((current) => changeFilter(current, 'name', next))}
      />
    ) : id === 'score' ? (
      <ScoreFilter
        value={typeof value === 'number' ? value : ''}
        onChange={(next) => setState((current) => changeFilter(current, 'score', next))}
      />
    ) : (
      <ActiveFilter
        value={activeChoices(value)}
        onChange={(next) => setState((current) => changeFilter(current, 'active', next))}
      />
    )
  const sorted = state.sorting[0]?.id === id ? state.sorting[0] : undefined
  return {
    sortDirection: sorted == null ? undefined : sorted.desc ? ('desc' as const) : ('asc' as const),
    onSort: () => setState((current) => cycleSort(current, id)),
    filter: { label: labels[id], active, onClear, children },
  }
}

function cellText(value: Atom | null): string {
  if (value == null) return '—'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return String(value)
}

function tableHeadArguments(state: TableState, setState: (update: (current: TableState) => TableState) => void) {
  return {
    name: tableHeadProps('name', state, setState),
    score: tableHeadProps('score', state, setState),
    active: tableHeadProps('active', state, setState),
  }
}

function SortingAndFilteringDemo() {
  const [state, setState] = useState<TableState>(initialTableState)
  const [loading, setLoading] = useState(false)
  const rows = tableRows(tableSource, state, 'en')
  const heads = tableHeadArguments(state, setState)
  const hasFilters = Object.values(state.filters).some((value) => !isClear(value))
  const count = loading ? 0 : rows.length

  return (
    <Stack gap="sm" className="max-w-3xl">
      <Stack direction="row" gap="sm" align="center">
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={!hasFilters}
          onClick={() => setState((current) => ({ ...current, filters: {} }))}
        >
          Clear filters
        </Button>
        <Button type="button" size="sm" variant="secondary" onClick={() => setLoading((value) => !value)}>
          {loading ? 'Show rows' : 'Show loading'}
        </Button>
      </Stack>
      <div role="region" aria-label="Team data" tabIndex={0} className="overflow-x-auto">
        <Table aria-busy={loading || undefined}>
          <caption>Team data</caption>
          <thead>
            <tr>
              <TableHead {...heads.name}>Name</TableHead>
              <TableHead {...heads.score}>Score</TableHead>
              <TableHead {...heads.active}>Active</TableHead>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3}>
                  <div role="status" aria-label="Loading rows" className="flex flex-col gap-space-2">
                    <Skeleton className="h-control-md w-full" />
                    <Skeleton className="h-control-md w-full" />
                  </div>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={3}>
                  <Placeholder header="No matching rows" description="Adjust or clear the column filters." />
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={String(row.name)}>
                  <td>{cellText(row.name ?? null)}</td>
                  <td>{cellText(row.score ?? null)}</td>
                  <td>{cellText(row.active ?? null)}</td>
                </tr>
              ))
            )}
          </tbody>
          <TableFooter>
            <tr>
              <th scope="row">Summary</th>
              <td colSpan={2}>
                <span aria-live="polite">{`${count} of ${tableSource.length} rows`}</span>
              </td>
            </tr>
          </TableFooter>
        </Table>
      </div>
    </Stack>
  )
}

export const SortingAndFiltering: Story = {
  render: () => <SortingAndFilteringDemo />,
  parameters: desc(
    'A controlled, interactive table using the normative caller algorithm: sort buttons cycle none → ascending → descending → none with one `aria-sort`, and each header opens a responsive filter dialog with live edits, a stable `Filter {label}` name and an active check. Empty string/array clear a filter while `false` and `0` remain active; Clear resets only that column and closing never reverts edits. The footer summarizes filtered rows with one polite count and Clear filters preserves sort. A filter with no matches shows Placeholder; Show loading uses Skeleton in a spanning cell and keeps the footer at 0 of 6.',
  ),
}

const columns: ColumnDef<TableRow>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'score', header: 'Score' },
  { accessorKey: 'active', header: 'Active' },
]

function TanStackTableDemo() {
  const [state, setState] = useState<TableState>(initialTableState)
  const data = tableRows(tableSource, state, 'en')
  const columnFilters: ColumnFiltersState = Object.entries(state.filters)
    .filter(([, value]) => !isClear(value))
    .map(([id, value]) => ({ id, value }))
  // oxlint-disable-next-line react/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: { sorting: state.sorting, columnFilters },
    manualSorting: true,
    manualFiltering: true,
    autoResetPageIndex: false,
    getCoreRowModel: getCoreRowModel(),
  })
  const rows = table.getRowModel().rows
  const heads = tableHeadArguments(state, setState)

  return (
    <div role="region" aria-label="Team data (TanStack)" tabIndex={0} className="overflow-x-auto">
      <Table>
        <caption>Team data via TanStack manual models</caption>
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => {
                const id = header.column.id as TableColumnId
                const sorted = header.column.getIsSorted()
                return (
                  <TableHead
                    key={header.id}
                    {...heads[id]}
                    labels={{
                      getFilterLabel: (label) => `Filter ${label}`,
                      clear: 'Reset filter',
                      done: 'Apply filter',
                      filterActive: 'Custom filter active',
                    }}
                    sortDirection={sorted === 'asc' ? 'asc' : sorted === 'desc' ? 'desc' : undefined}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                )
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={3}>
                <Placeholder header="No matching rows" description="Adjust or clear the column filters." />
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
        <TableFooter>
          <tr>
            <th scope="row">Summary</th>
            <td colSpan={2}>
              <span aria-live="polite">{`${rows.length} of ${tableSource.length} rows`}</span>
            </td>
          </tr>
        </TableFooter>
      </Table>
    </div>
  )
}

export const TanStack: Story = {
  render: () => <TanStackTableDemo />,
  name: 'TanStack',
  parameters: desc(
    'The same normative state algorithm feeding TanStack Table: `data = tableRows(source, state, locale)`, sorting and present filters as `columnFilters`, `manualSorting: true` and `manualFiltering: true` with `getCoreRowModel()`, so TanStack does not transform rows a second time. `getHeaderGroups()` renders through `TableHead`, `getIsSorted()` drives the direction mark, and the header controls update the same controlled state. `autoResetPageIndex: false` (or `manualPagination: true`) is required with this manual recipe because recreating row data each render otherwise triggers TanStack pagination resets in a loop. The source includes two null ties, numeric 2 vs 10, false/0 values and empty choice arrays; nulls sort last in both directions and ties keep source order.',
  ),
}
