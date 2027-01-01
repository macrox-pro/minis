import { configure } from '@testing-library/dom'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { StrictMode, useState } from 'react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { renderWithHostBack } from '../../testing/host-back'
import { stubMatchMedia } from '../../testing/media'
import { Button } from './button'
import { Table } from './table'
import { TableFooter } from './table-footer'
import { TableHead } from './table-head'

configure({ asyncUtilTimeout: 3000 })

const WIDTHS = [
  { name: 'wide Popover', md: true, slot: 'popover' },
  { name: 'narrow Sheet', md: false, slot: 'sheet' },
] as const

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function triggerOf(container: HTMLElement, name = 'Filter Row'): HTMLButtonElement {
  const button = within(container).getByRole('button', { name }) as HTMLButtonElement
  return button
}

function rowTexts(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll('tbody tr')).map((row) => row.querySelector('td')?.textContent ?? '')
}

function footerText(container: HTMLElement): string {
  return container.querySelector('tfoot')?.textContent ?? ''
}

describe('Table primitives', () => {
  it('keeps the presentational Table, scoped native fallbacks and passive TableHead semantics', () => {
    const { container, getByRole } = render(
      <Table>
        <caption>Team</caption>
        <thead>
          <tr>
            <TableHead aria-sort="other" colSpan={2} className="text-end">
              Name
            </TableHead>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Ada</th>
            <td>Engineer</td>
          </tr>
        </tbody>
        <TableFooter>
          <tr>
            <th scope="row">Total</th>
            <td>1</td>
          </tr>
        </TableFooter>
      </Table>,
    )
    const table = container.querySelector('table') as HTMLTableElement
    expect(table).toHaveAttribute('data-slot', 'table')
    expect(table.className).not.toContain('overflow-x-auto')
    expect(table.className).toContain('[&_th:not([data-slot])]')
    expect(table.className).toContain('[&_td:not([data-slot])]')
    expect(table.className).not.toMatch(/\[&_th\]:/)

    const head = getByRole('columnheader')
    expect(head).toHaveAttribute('data-slot', 'table-head')
    expect(head).toHaveAttribute('scope', 'col')
    expect(head).toHaveAttribute('aria-sort', 'other')
    expect(head).toHaveAttribute('colspan', '2')
    expect(head).toHaveClass('text-end')
    expect(head).not.toHaveClass('text-start')
    expect(container.querySelector('tbody th[scope="row"]')).toHaveTextContent('Ada')

    const footer = container.querySelector('tfoot')
    expect(footer).toHaveAttribute('data-slot', 'table-footer')
    expect(footer).toHaveClass('border-t', 'border-border', 'bg-secondary', 'text-foreground')
  })

  it('renders the four header modes with sort cycling and stable filter names', () => {
    const onSort = vi.fn()
    const filter = { label: 'Role', active: false, onClear: vi.fn(), children: <span>controls</span> }
    const { container, rerender } = render(
      <Table>
        <thead>
          <tr>
            <TableHead>Passive</TableHead>
            <TableHead onSort={onSort}>Sort</TableHead>
            <TableHead aria-sort="ascending" filter={filter}>
              Filter
            </TableHead>
            <TableHead onSort={onSort} filter={filter}>
              Both
            </TableHead>
          </tr>
        </thead>
      </Table>,
    )
    const heads = Array.from(container.querySelectorAll<HTMLElement>('th[data-slot="table-head"]'))
    expect(heads[0]).toHaveTextContent('Passive')
    expect(within(heads[0]!).queryByRole('button')).toBeNull()

    expect(heads[1]).toHaveClass('p-0')
    const sortOne = within(heads[1]!).getByRole('button', { name: 'Sort' })
    expect(sortOne).toHaveAttribute('data-slot', 'table-sort')
    expect(sortOne).toHaveClass('min-h-control-lg')
    expect(sortOne.querySelector('[data-slot="table-sort-indicator"]')).toHaveTextContent('↕')
    expect(sortOne.querySelector('[data-slot="table-sort-indicator"]')).toHaveAttribute('aria-hidden', 'true')
    fireEvent.click(sortOne)
    expect(onSort).toHaveBeenLastCalledWith('asc')
    expect(heads[1]).not.toHaveAttribute('aria-sort')

    const filterOnly = heads[2]!
    expect(filterOnly).toHaveTextContent('Filter')
    expect(filterOnly).not.toHaveAttribute('aria-sort')
    const filterButton = within(filterOnly).getByRole('button', { name: 'Filter Role' })
    expect(filterButton).not.toHaveAttribute('aria-pressed')
    expect(filterButton).toHaveAttribute('aria-haspopup', 'dialog')

    const both = heads[3]!
    const bothButtons = within(both).getAllByRole('button')
    expect(bothButtons.map((button) => button.getAttribute('aria-label') ?? button.textContent)).toEqual([
      'Both↕',
      'Filter Role',
    ])

    rerender(
      <Table>
        <thead>
          <tr>
            <TableHead onSort={onSort} sortDirection="asc">
              Sort
            </TableHead>
            <TableHead onSort={onSort} sortDirection="desc">
              Desc
            </TableHead>
          </tr>
        </thead>
      </Table>,
    )
    const sortAsc = screen.getByRole('columnheader', { name: 'Sort' })
    expect(sortAsc).toHaveAttribute('aria-sort', 'ascending')
    expect(sortAsc.querySelector('[data-slot="table-sort-indicator"]')).toHaveTextContent('↑')
    const sortDesc = screen.getByRole('columnheader', { name: 'Desc' })
    expect(sortDesc).toHaveAttribute('aria-sort', 'descending')
    expect(sortDesc.querySelector('[data-slot="table-sort-indicator"]')).toHaveTextContent('↓')
    fireEvent.click(within(sortAsc).getByRole('button', { name: 'Sort' }))
    expect(onSort).toHaveBeenLastCalledWith('desc')
    fireEvent.click(within(sortDesc).getByRole('button', { name: 'Desc' }))
    expect(onSort).toHaveBeenLastCalledWith(undefined)

    const disabled = render(
      <Table>
        <thead>
          <tr>
            <TableHead disabled onSort={onSort} filter={filter}>
              Off
            </TableHead>
          </tr>
        </thead>
      </Table>,
    )
    const disabledHead = disabled.container.querySelector('th[data-slot="table-head"]') as HTMLElement
    const disabledButtons = within(disabledHead).getAllByRole('button')
    expect(disabledButtons).toHaveLength(2)
    for (const button of disabledButtons) expect(button).toBeDisabled()
  })

  it('localizes the filter trigger, active description, Clear and Done labels', async () => {
    stubMatchMedia({ md: true, reducedMotion: true })
    const onClear = vi.fn()
    const { container } = render(
      <Table>
        <thead>
          <tr>
            <TableHead
              labels={{
                getFilterLabel: (label) => `Filter by ${label}`,
                clear: 'Reset filter',
                done: 'Apply filter',
                filterActive: 'Filter has a value',
              }}
              filter={{ label: 'Role', active: true, onClear, children: <input aria-label="Role filter" /> }}
            >
              Role
            </TableHead>
          </tr>
        </thead>
      </Table>,
    )
    const trigger = triggerOf(container, 'Filter by Role')
    expect(document.getElementById(trigger.getAttribute('aria-describedby')!)).toHaveTextContent('Filter has a value')

    fireEvent.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: 'Filter by Role' })
    expect(within(dialog).getByText('Filter by Role')).toBeInTheDocument()
    const clear = within(dialog).getByRole('button', { name: 'Reset filter' })
    const done = within(dialog).getByRole('button', { name: 'Apply filter' })
    fireEvent.click(clear)
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(within(dialog).getByRole('button', { name: 'Apply filter' })).toBe(done)
    fireEvent.click(done)
    await waitFor(() => expect(trigger).toHaveFocus())
  })
})

type Row = { name: string; score: number }

const SOURCE: Row[] = [
  { name: 'Ada Lovelace', score: 10 },
  { name: 'Linus Torvalds', score: 2 },
  { name: 'Grace Hopper', score: 7 },
]

function isFilterActive(value: string) {
  return value !== ''
}

function sortRows(rows: readonly Row[], sorting: { id: keyof Row; desc: boolean } | null): Row[] {
  const result = [...rows]
  if (sorting == null) return result
  const direction = sorting.desc ? -1 : 1
  return result.toSorted((first, second) => {
    const left = first[sorting.id]
    const right = second[sorting.id]
    if (left == null || right == null) return Number(left == null) - Number(right == null)
    const diff = typeof left === 'string' ? left.localeCompare(String(right), 'en') : Number(left) - Number(right)
    return diff * direction
  })
}

function DirectoryTable() {
  const [sorting, setSorting] = useState<{ id: keyof Row; desc: boolean } | null>(null)
  const [nameFilter, setNameFilter] = useState('')
  const [scoreFilter, setScoreFilter] = useState('')

  const filtered = SOURCE.filter((row) => {
    if (nameFilter !== '' && !row.name.toLowerCase().includes(nameFilter.toLowerCase())) return false
    if (scoreFilter !== '') {
      const minimum = Number(scoreFilter)
      if (!Number.isFinite(minimum) || row.score < minimum) return false
    }
    return true
  })
  const rows = sortRows(filtered, sorting)
  const sortDirection = (id: keyof Row) =>
    sorting?.id === id ? (sorting.desc ? ('desc' as const) : ('asc' as const)) : undefined
  const handleSort = (id: keyof Row) => (next: 'asc' | 'desc' | undefined) =>
    setSorting(next == null ? null : { id, desc: next === 'desc' })

  return (
    <div role="region" aria-label="Directory" tabIndex={0}>
      <Table>
        <caption>Team directory</caption>
        <thead>
          <tr>
            <TableHead
              sortDirection={sortDirection('name')}
              onSort={handleSort('name')}
              filter={{
                label: 'Name',
                active: isFilterActive(nameFilter),
                onClear: () => setNameFilter(''),
                children: (
                  <label className="flex flex-col gap-space-1">
                    <span>Name contains</span>
                    <input
                      aria-label="Name contains"
                      value={nameFilter}
                      onChange={(event) => setNameFilter(event.target.value)}
                    />
                  </label>
                ),
              }}
            >
              Name
            </TableHead>
            <TableHead
              sortDirection={sortDirection('score')}
              onSort={handleSort('score')}
              filter={{
                label: 'Score',
                active: isFilterActive(scoreFilter),
                onClear: () => setScoreFilter(''),
                children: (
                  <input
                    aria-label="Minimum score"
                    inputMode="numeric"
                    value={scoreFilter}
                    onChange={(event) => setScoreFilter(event.target.value)}
                  />
                ),
              }}
            >
              Score
            </TableHead>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <td>{row.name}</td>
              <td>{row.score}</td>
            </tr>
          ))}
        </tbody>
        <TableFooter>
          <tr>
            <th scope="row">Summary</th>
            <td>{`${rows.length} of ${SOURCE.length}`}</td>
          </tr>
        </TableFooter>
      </Table>
      <Button
        type="button"
        size="sm"
        onClick={() => {
          setNameFilter('')
          setScoreFilter('')
        }}
      >
        Clear filters
      </Button>
    </div>
  )
}

function FilterHarness({
  content,
  active = true,
  disabled = false,
  showFilter = true,
  onClear = () => {},
}: {
  content: ReactNode
  active?: boolean
  disabled?: boolean
  showFilter?: boolean
  onClear?: () => void
}) {
  return (
    <div role="region" aria-label="Filter region" tabIndex={0}>
      <Table>
        <thead>
          <tr>
            <TableHead
              disabled={disabled}
              filter={showFilter ? { label: 'Row', active, onClear, children: content } : undefined}
            >
              Row
            </TableHead>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Value</td>
          </tr>
        </tbody>
      </Table>
      <button type="button">Outside</button>
    </div>
  )
}

function ClearHarness({ disappearInput = false }: { disappearInput?: boolean }) {
  const [active, setActive] = useState(true)
  const [value, setValue] = useState('x')
  return (
    <FilterHarness
      active={active}
      onClear={() => setActive(false)}
      content={
        disappearInput && !active ? (
          <span>Cleared</span>
        ) : (
          <input aria-label="Value" value={value} onChange={(event) => setValue(event.target.value)} />
        )
      }
    />
  )
}

function UnmountHarness({ onClear }: { onClear: () => void }) {
  const [columnVisible, setColumnVisible] = useState(true)
  const [regionVisible, setRegionVisible] = useState(true)
  const [value, setValue] = useState('retained filter')

  return (
    <>
      {regionVisible ? (
        <div role="region" aria-label="Results scroll region" tabIndex={0} className="overflow-auto">
          <Table>
            <thead>
              <tr>
                {columnVisible ? (
                  <TableHead
                    filter={{
                      label: 'Name',
                      active: value !== '',
                      onClear: () => {
                        onClear()
                        setValue('')
                      },
                      children: (
                        <input
                          aria-label="Name filter"
                          value={value}
                          onChange={(event) => setValue(event.target.value)}
                        />
                      ),
                    }}
                  >
                    Name
                  </TableHead>
                ) : null}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Row</td>
              </tr>
            </tbody>
          </Table>
          <output data-testid="retained-filter-value">{value}</output>
        </div>
      ) : null}
      <button type="button" data-testid="remove-column" onClick={() => setColumnVisible(false)}>
        Remove column
      </button>
      <button type="button" data-testid="remove-region" onClick={() => setRegionVisible(false)}>
        Remove region
      </button>
      <button type="button">Outside action</button>
    </>
  )
}

describe('TableHead filter', () => {
  it.each(WIDTHS)(
    'sorts, filters through the $name dialog, clears and keeps sort in a controlled interaction',
    async ({ md, slot }) => {
      stubMatchMedia({ md, reducedMotion: true })
      const { container } = render(<DirectoryTable />)
      const heads = Array.from(container.querySelectorAll<HTMLElement>('th[data-slot="table-head"]'))
      const nameHead = heads[0]!
      const scoreHead = heads[1]!
      const nameSort = within(nameHead).getByRole('button', { name: 'Name' })
      const scoreSort = within(scoreHead).getByRole('button', { name: 'Score' })

      expect(rowTexts(container)).toEqual(['Ada Lovelace', 'Linus Torvalds', 'Grace Hopper'])
      fireEvent.click(nameSort)
      expect(nameHead).toHaveAttribute('aria-sort', 'ascending')
      expect(container.querySelectorAll('thead [aria-sort]')).toHaveLength(1)
      expect(rowTexts(container)).toEqual(['Ada Lovelace', 'Grace Hopper', 'Linus Torvalds'])
      fireEvent.click(nameSort)
      expect(nameHead).toHaveAttribute('aria-sort', 'descending')
      expect(rowTexts(container)).toEqual(['Linus Torvalds', 'Grace Hopper', 'Ada Lovelace'])
      fireEvent.click(nameSort)
      expect(nameHead).not.toHaveAttribute('aria-sort')
      expect(rowTexts(container)).toEqual(['Ada Lovelace', 'Linus Torvalds', 'Grace Hopper'])

      fireEvent.click(nameSort)
      fireEvent.click(scoreSort)
      expect(nameHead).not.toHaveAttribute('aria-sort')
      expect(scoreHead).toHaveAttribute('aria-sort', 'ascending')
      expect(container.querySelectorAll('thead [aria-sort]')).toHaveLength(1)
      expect(rowTexts(container)).toEqual(['Linus Torvalds', 'Grace Hopper', 'Ada Lovelace'])

      const filterTrigger = within(nameHead).getByRole('button', { name: 'Filter Name' })
      expect(filterTrigger).toHaveAttribute('aria-haspopup', 'dialog')
      expect(filterTrigger).toHaveAttribute('aria-expanded', 'false')
      expect(filterTrigger).not.toHaveAttribute('aria-controls')
      expect(filterTrigger).not.toHaveAttribute('aria-pressed')
      expect(filterTrigger).not.toHaveAttribute('aria-describedby')

      fireEvent.click(filterTrigger)
      const dialog = await screen.findByRole('dialog', { name: 'Filter Name' })
      await act(async () => {})
      expect(dialog).toHaveAttribute('data-slot', slot)
      expect(within(dialog).getAllByText('Filter Name')).toHaveLength(1)
      expect(filterTrigger).toHaveAttribute('aria-expanded', 'true')
      expect(filterTrigger).toHaveAttribute('aria-controls', dialog.id)

      const input = within(dialog).getByRole('textbox', { name: 'Name contains' })
      await waitFor(() => expect(input).toHaveFocus())
      fireEvent.change(input, { target: { value: 'ada' } })
      expect(rowTexts(container)).toEqual(['Ada Lovelace'])
      expect(footerText(container)).toContain('1 of 3')
      expect(scoreHead).toHaveAttribute('aria-sort', 'ascending')
      expect(filterTrigger).toHaveAttribute('data-active', 'true')
      expect(filterTrigger).not.toHaveAttribute('aria-pressed')
      expect(filterTrigger.querySelectorAll('svg')).toHaveLength(2)
      const describedBy = filterTrigger.getAttribute('aria-describedby')
      expect(describedBy).toBeTruthy()
      expect(document.getElementById(describedBy!)).toHaveTextContent('Filter active')

      const clear = within(dialog).getByRole('button', { name: 'Clear' })
      fireEvent.click(clear)
      expect(rowTexts(container)).toEqual(['Linus Torvalds', 'Grace Hopper', 'Ada Lovelace'])
      expect(footerText(container)).toContain('3 of 3')
      expect(scoreHead).toHaveAttribute('aria-sort', 'ascending')
      expect(filterTrigger).not.toHaveAttribute('data-active')
      expect(filterTrigger).not.toHaveAttribute('aria-describedby')
      expect(filterTrigger.querySelectorAll('svg')).toHaveLength(1)
      expect(within(dialog).queryByRole('button', { name: 'Clear' })).toBeNull()
      expect(screen.getByRole('dialog', { name: 'Filter Name' })).toBeInTheDocument()
      expect(input).toHaveFocus()

      fireEvent.change(input, { target: { value: 'grace' } })
      expect(rowTexts(container)).toEqual(['Grace Hopper'])
      fireEvent.click(within(dialog).getByRole('button', { name: 'Done' }))
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      expect(filterTrigger).toHaveFocus()
      expect(rowTexts(container)).toEqual(['Grace Hopper'])
      expect(filterTrigger).toHaveAttribute('aria-expanded', 'false')
      expect(filterTrigger).not.toHaveAttribute('aria-controls')

      fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
      expect(rowTexts(container)).toEqual(['Linus Torvalds', 'Grace Hopper', 'Ada Lovelace'])
      expect(scoreHead).toHaveAttribute('aria-sort', 'ascending')
      expect(footerText(container)).toContain('3 of 3')
    },
  )

  it.each(WIDTHS)('focuses the first tabbable filter control, else Done, in the $name dialog', async ({ md }) => {
    stubMatchMedia({ md, reducedMotion: true })
    const cases: { name: string; content: ReactNode; active?: boolean; focus: () => HTMLElement }[] = [
      {
        name: 'input',
        content: <input aria-label="Search" />,
        focus: () => screen.getByRole('textbox', { name: 'Search' }),
      },
      {
        name: 'checkbox',
        content: <input type="checkbox" aria-label="Only active" />,
        focus: () => screen.getByRole('checkbox', { name: 'Only active' }),
      },
      {
        name: 'custom button',
        content: <button type="button">Apply custom</button>,
        focus: () => screen.getByRole('button', { name: 'Apply custom' }),
      },
      {
        name: 'no tabbable content with Clear',
        content: <span>No controls</span>,
        active: true,
        focus: () => screen.getByRole('button', { name: 'Clear' }),
      },
      {
        name: 'no tabbable content without Clear',
        content: <span>No controls</span>,
        active: false,
        focus: () => screen.getByRole('button', { name: 'Done' }),
      },
    ]
    for (const item of cases) {
      const view = render(<FilterHarness active={item.active ?? true} content={item.content} />)
      const trigger = triggerOf(view.container)
      fireEvent.click(trigger)
      const dialog = await screen.findByRole('dialog', { name: 'Filter Row' })
      await act(async () => {})
      await waitFor(() => expect(item.focus()).toHaveFocus())
      expect(dialog).toBeInTheDocument()
      fireEvent.keyDown(document, { key: 'Escape' })
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      expect(trigger).toHaveFocus()
      view.unmount()
    }
  })

  it.each(WIDTHS)(
    'retains usable focus after Clear and falls back to Done when a control disappears ($name)',
    async ({ md }) => {
      stubMatchMedia({ md, reducedMotion: true })
      const first = render(<ClearHarness />)
      fireEvent.click(triggerOf(first.container))
      await screen.findByRole('dialog', { name: 'Filter Row' })
      await act(async () => {})
      const input = screen.getByRole('textbox', { name: 'Value' })
      await waitFor(() => expect(input).toHaveFocus())
      fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
      expect(input).toHaveFocus()
      expect(screen.getByRole('dialog', { name: 'Filter Row' })).toBeInTheDocument()
      first.unmount()

      const second = render(<ClearHarness disappearInput />)
      fireEvent.click(triggerOf(second.container))
      await screen.findByRole('dialog', { name: 'Filter Row' })
      await act(async () => {})
      const disappearing = screen.getByRole('textbox', { name: 'Value' })
      await waitFor(() => expect(disappearing).toHaveFocus())
      fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
      await waitFor(() => expect(screen.queryByRole('textbox', { name: 'Value' })).toBeNull())
      await waitFor(() => expect(screen.getByRole('button', { name: 'Done' })).toHaveFocus())
      expect(screen.getByRole('dialog', { name: 'Filter Row' })).toBeInTheDocument()
      second.unmount()
    },
  )

  it('preserves an outside focus destination on wide focus-out and restores the trigger on inert outside press', async () => {
    stubMatchMedia({ md: true, reducedMotion: true })
    const view = render(<FilterHarness content={<input aria-label="Search" />} />)
    const trigger = triggerOf(view.container)
    const outside = screen.getByRole('button', { name: 'Outside' })
    fireEvent.click(trigger)
    await screen.findByRole('dialog', { name: 'Filter Row' })
    await act(async () => {})
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Search' })).toHaveFocus())

    outside.focus()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(outside).toHaveFocus()

    fireEvent.click(trigger)
    await screen.findByRole('dialog', { name: 'Filter Row' })
    await act(async () => {})
    fireEvent.pointerDown(document.body)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(trigger).toHaveFocus()

    fireEvent.click(trigger)
    await screen.findByRole('dialog', { name: 'Filter Row' })
    await act(async () => {})
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Search' })).toHaveFocus())
    fireEvent.pointerDown(outside)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(outside).toHaveFocus()
    expect(trigger).not.toHaveFocus()
    view.unmount()
  })

  it('repairs focus to the surviving named region when an open filter column unmounts', async () => {
    stubMatchMedia({ md: true, reducedMotion: true })
    const onClear = vi.fn()
    const { view, counts, connect } = renderWithHostBack(
      <StrictMode>
        <UnmountHarness onClear={onClear} />
      </StrictMode>,
    )
    await connect()
    const region = view.getByRole('region', { name: 'Results scroll region' })
    fireEvent.click(triggerOf(view.container, 'Filter Name'))
    const dialog = await screen.findByRole('dialog', { name: 'Filter Name' })
    await act(async () => {})
    const input = within(dialog).getByRole('textbox', { name: 'Name filter' })
    await waitFor(() => expect(input).toHaveFocus())
    expect(counts.acquisitions).toBeGreaterThan(0)
    expect(counts.releases).toBeLessThan(counts.acquisitions)

    fireEvent.click(screen.getByTestId('remove-column'))

    await waitFor(() => expect(region).toHaveFocus())
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(counts.releases).toBe(counts.acquisitions))
    expect(onClear).not.toHaveBeenCalled()
    expect(screen.getByTestId('retained-filter-value')).toHaveTextContent('retained filter')
  })

  it('preserves a valid external focus destination when the open column unmounts', async () => {
    stubMatchMedia({ md: true, reducedMotion: true })
    const onClear = vi.fn()
    const view = render(<UnmountHarness onClear={onClear} />)
    fireEvent.click(triggerOf(view.container, 'Filter Name'))
    const dialog = await screen.findByRole('dialog', { name: 'Filter Name' })
    await act(async () => {})
    await waitFor(() => expect(within(dialog).getByRole('textbox', { name: 'Name filter' })).toHaveFocus())
    const outside = screen.getByRole('button', { name: 'Outside action' })

    act(() => {
      outside.focus()
      fireEvent.click(screen.getByTestId('remove-column'))
    })

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(outside).toHaveFocus()
    expect(onClear).not.toHaveBeenCalled()
    expect(screen.getByTestId('retained-filter-value')).toHaveTextContent('retained filter')
  })

  it('does not focus a disconnected region when the whole region unmounts', async () => {
    stubMatchMedia({ md: true, reducedMotion: true })
    const onClear = vi.fn()
    const view = render(<UnmountHarness onClear={onClear} />)
    const region = screen.getByRole('region', { name: 'Results scroll region' })
    fireEvent.click(triggerOf(view.container, 'Filter Name'))
    const dialog = await screen.findByRole('dialog', { name: 'Filter Name' })
    await act(async () => {})
    await waitFor(() => expect(within(dialog).getByRole('textbox', { name: 'Name filter' })).toHaveFocus())

    fireEvent.click(screen.getByTestId('remove-region'))

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(region.isConnected).toBe(false)
    expect(document.activeElement?.isConnected).toBe(true)
    expect(document.activeElement).not.toBe(region)
    expect(onClear).not.toHaveBeenCalled()
  })

  it.each(WIDTHS)(
    'closes without clearing when disabled or removed and recovers focus to the header ($name)',
    async ({ md }) => {
      stubMatchMedia({ md, reducedMotion: true })
      const onClear = vi.fn()
      const view = render(<FilterHarness onClear={onClear} content={<input aria-label="Search" />} />)
      fireEvent.click(triggerOf(view.container))
      await screen.findByRole('dialog', { name: 'Filter Row' })
      await act(async () => {})
      await waitFor(() => expect(screen.getByRole('textbox', { name: 'Search' })).toHaveFocus())

      view.rerender(<FilterHarness disabled onClear={onClear} content={<input aria-label="Search" />} />)
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      const head = screen.getByRole('columnheader')
      expect(head).toHaveAttribute('tabindex', '-1')
      expect(head).toHaveFocus()
      expect(triggerOf(view.container)).toBeDisabled()
      expect(onClear).not.toHaveBeenCalled()
      expect(triggerOf(view.container)).toHaveAttribute('data-active', 'true')
      view.unmount()

      const removed = render(<FilterHarness onClear={onClear} content={<input aria-label="Search" />} />)
      fireEvent.click(triggerOf(removed.container))
      await screen.findByRole('dialog', { name: 'Filter Row' })
      await act(async () => {})
      await waitFor(() => expect(screen.getByRole('textbox', { name: 'Search' })).toHaveFocus())

      removed.rerender(<FilterHarness showFilter={false} onClear={onClear} content={<span />} />)
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      const survivingHead = screen.getByRole('columnheader')
      expect(survivingHead).toHaveAttribute('tabindex', '-1')
      expect(survivingHead).toHaveFocus()
      expect(onClear).not.toHaveBeenCalled()
      removed.unmount()
    },
  )
})
