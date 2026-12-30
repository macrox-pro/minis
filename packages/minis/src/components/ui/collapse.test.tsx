import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Collapse } from './collapse'

describe('Collapse', () => {
  it('toggles open and closed while keeping the panel and content mounted', () => {
    const panel = (open: boolean, text = 'Body copy') => (
      <Collapse slot="accordion-content" open={open}>
        <p>{text}</p>
      </Collapse>
    )
    const { container, rerender } = render(panel(false))
    const root = container.firstElementChild as HTMLElement
    const content = root.firstElementChild as HTMLElement
    const body = content.firstElementChild as HTMLElement
    expect(root).toHaveAttribute('data-state', 'closed')
    expect(root).toHaveAttribute('aria-hidden', 'true')
    expect(root).toHaveAttribute('inert')

    rerender(panel(true))
    expect(container.firstElementChild).toBe(root)
    expect(content.firstElementChild).toBe(body)
    expect(root).toHaveAttribute('data-state', 'open')
    expect(root).toHaveAttribute('aria-hidden', 'false')
    expect(root).not.toHaveAttribute('inert')

    rerender(panel(false, 'Updated'))
    expect(container.firstElementChild).toBe(root)
    expect(content.firstElementChild).toBe(body)
    expect(body).toHaveTextContent('Updated')
    expect(root).toHaveAttribute('data-state', 'closed')
    expect(root).toHaveAttribute('aria-hidden', 'true')
    expect(root).toHaveAttribute('inert')
  })

  it('forwards accessible attributes to a labeled region and omits unset ones', () => {
    const { getByRole, unmount } = render(
      <div>
        <span id="panel-heading">Details</span>
        <Collapse id="details-panel" slot="custom-panel" open role="region" labelledBy="panel-heading">
          <p>Body copy</p>
        </Collapse>
      </div>,
    )
    const panel = getByRole('region', { name: 'Details' })
    expect(panel).toHaveAttribute('id', 'details-panel')
    expect(panel).toHaveAttribute('data-slot', 'custom-panel')
    unmount()

    const plain = render(
      <Collapse slot="accordion-content" open>
        <p>Body copy</p>
      </Collapse>,
    )
    const root = plain.container.firstElementChild as HTMLElement
    expect(root).not.toHaveAttribute('id')
    expect(root).not.toHaveAttribute('role')
    expect(root).not.toHaveAttribute('aria-labelledby')
  })
})
