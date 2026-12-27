import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Collapse } from './collapse'

describe('Collapse', () => {
  it('renders the closed panel contract and clips the content wrapper', () => {
    const { container } = render(
      <Collapse slot="accordion-content" open={false}>
        <p>Body copy</p>
      </Collapse>,
    )
    const panel = container.firstElementChild as HTMLElement
    const content = panel.firstElementChild as HTMLElement

    expect(panel.tagName).toBe('DIV')
    expect(panel).toHaveAttribute('data-slot', 'accordion-content')
    expect(panel).toHaveAttribute('data-state', 'closed')
    expect(panel).toHaveAttribute('aria-hidden', 'true')
    expect(panel).toHaveAttribute('inert')
    expect(panel).toHaveClass('minis-motion-accordion')
    expect(content).toHaveClass('min-h-0', 'overflow-hidden')
    expect(content).toHaveTextContent('Body copy')
  })

  it('switches the open state attributes while keeping the content mounted', () => {
    const { container } = render(
      <Collapse slot="accordion-content" open>
        <p>Body copy</p>
      </Collapse>,
    )
    const panel = container.firstElementChild as HTMLElement

    expect(panel).toHaveAttribute('data-state', 'open')
    expect(panel).toHaveAttribute('aria-hidden', 'false')
    expect(panel).not.toHaveAttribute('inert')
    expect(panel.textContent).toContain('Body copy')
  })

  it('transitions closed to open to closed without replacing the DOM', () => {
    const { container, rerender } = render(
      <Collapse slot="accordion-content" open={false}>
        <p>Body copy</p>
      </Collapse>,
    )
    const panel = container.firstElementChild as HTMLElement
    const content = panel.firstElementChild as HTMLElement
    const body = content.firstElementChild as HTMLElement

    rerender(
      <Collapse slot="accordion-content" open>
        <p>Body copy</p>
      </Collapse>,
    )
    expect(container.firstElementChild).toBe(panel)
    expect(panel.firstElementChild).toBe(content)
    expect(content.firstElementChild).toBe(body)
    expect(panel).toHaveAttribute('data-state', 'open')
    expect(panel).toHaveAttribute('aria-hidden', 'false')
    expect(panel).not.toHaveAttribute('inert')

    rerender(
      <Collapse slot="accordion-content" open={false}>
        <p>Body copy</p>
      </Collapse>,
    )
    expect(container.firstElementChild).toBe(panel)
    expect(panel.firstElementChild).toBe(content)
    expect(content.firstElementChild).toBe(body)
    expect(panel).toHaveAttribute('data-state', 'closed')
    expect(panel).toHaveAttribute('aria-hidden', 'true')
    expect(panel).toHaveAttribute('inert')
    expect(body).toHaveTextContent('Body copy')
  })

  it('updates children in the same content wrapper on rerender', () => {
    const { container, rerender } = render(
      <Collapse slot="steps-description" open>
        <p>First body</p>
      </Collapse>,
    )
    const panel = container.firstElementChild as HTMLElement
    const content = panel.firstElementChild as HTMLElement

    rerender(
      <Collapse slot="steps-description" open>
        <p>Second body</p>
      </Collapse>,
    )
    expect(container.firstElementChild).toBe(panel)
    expect(panel.firstElementChild).toBe(content)
    expect(content).toHaveTextContent('Second body')
    expect(content).not.toHaveTextContent('First body')
  })

  it('forwards id, role, aria-labelledby, and data-slot', () => {
    const { container, getByRole } = render(
      <div>
        <span id="panel-heading">Details</span>
        <Collapse id="details-panel" slot="custom-panel" open role="region" labelledBy="panel-heading">
          <p>Body copy</p>
        </Collapse>
      </div>,
    )
    const panel = container.querySelector('[data-slot="custom-panel"]') as HTMLElement

    expect(panel).toHaveAttribute('id', 'details-panel')
    expect(panel).toHaveAttribute('role', 'region')
    expect(panel).toHaveAttribute('aria-labelledby', 'panel-heading')
    expect(getByRole('region', { name: 'Details' })).toBe(panel)
  })

  it('omits optional forwarding attributes when they are not provided', () => {
    const { container } = render(
      <Collapse slot="accordion-content" open>
        <p>Body copy</p>
      </Collapse>,
    )
    const panel = container.firstElementChild as HTMLElement

    expect(panel).not.toHaveAttribute('id')
    expect(panel).not.toHaveAttribute('role')
    expect(panel).not.toHaveAttribute('aria-labelledby')
  })
})
