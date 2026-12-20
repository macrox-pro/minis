import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Table, tableVariants } from './table'

describe('Table', () => {
  it('renders table with data-slot table, className, native props, and ref', () => {
    const ref = createRef<HTMLTableElement>()
    const { container } = render(
      <Table ref={ref} id="x" className="text-muted-foreground">
        <tbody>
          <tr>
            <td>Cell</td>
          </tr>
        </tbody>
      </Table>,
    )
    const el = container.firstElementChild as HTMLTableElement
    expect(el.tagName).toBe('TABLE')
    expect(el).toHaveAttribute('data-slot', 'table')
    expect(el).toHaveTextContent('Cell')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(tableVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('keeps native thead and tbody for structural table wiring', () => {
    const { container } = render(
      <Table>
        <thead>
          <tr>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Ada</td>
          </tr>
        </tbody>
      </Table>,
    )
    const table = container.querySelector('[data-slot="table"]')
    expect(table?.querySelector('thead th')).toHaveTextContent('Name')
    expect(table?.querySelector('tbody td')).toHaveTextContent('Ada')
  })
})
