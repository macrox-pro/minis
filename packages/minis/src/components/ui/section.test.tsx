import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Section, sectionVariants } from './section'

describe('Section', () => {
  it('renders section with data-slot section, className, native props, and ref', () => {
    const ref = createRef<HTMLElement>()
    const { container } = render(
      <Section ref={ref} id="x" className="text-muted-foreground">
        Section
      </Section>,
    )
    const el = container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('SECTION')
    expect(el).toHaveAttribute('data-slot', 'section')
    expect(el).toHaveTextContent('Section')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(sectionVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('labels the section from a text header', () => {
    const { getByRole } = render(<Section header="Mail">Inbox</Section>)
    const heading = getByRole('heading', { name: 'Mail' })
    expect(heading).toHaveAttribute('data-slot', 'subheadline')
    expect(heading.closest('[data-slot="section-header"]')).not.toBeNull()
    expect(getByRole('region', { name: 'Mail' })).toBe(getByRole('region'))
  })

  it('renders a component header without wrapping it in a subheadline', () => {
    const { getByRole, queryByRole } = render(
      <Section header={<p data-testid="custom-header">Custom header</p>}>Inbox</Section>,
    )
    expect(
      getByRole('region', { name: 'Custom header' }).querySelector('[data-slot="section-header"]'),
    ).toHaveTextContent('Custom header')
    expect(queryByRole('heading')).toBeNull()
  })

  it('renders a text footer after the children', () => {
    const { container } = render(
      <Section header="Mail" footer="Unread messages stay here.">
        Inbox
      </Section>,
    )
    const root = container.firstElementChild as HTMLElement
    const footer = root.querySelector('[data-slot="section-footer"]')
    expect(footer).toHaveTextContent('Unread messages stay here.')
    expect(root.lastElementChild).toBe(footer)
  })

  it('renders a component footer without replacing it', () => {
    const { getByRole } = render(<Section footer={<button type="button">Clear</button>}>Inbox</Section>)
    const button = getByRole('button', { name: 'Clear' })
    expect(button.closest('[data-slot="section-footer"]')).not.toBeNull()
  })
  it('preserves the bordered Surface styling and caller overrides on a single section root', () => {
    const { container, getByRole, rerender } = render(<Section header="Mail">Inbox</Section>)
    const section = getByRole('region', { name: 'Mail' })
    expect(container.childElementCount).toBe(1)
    expect(section.tagName).toBe('SECTION')
    expect(section.className).toBe(sectionVariants())
    expect(section).toHaveClass('rounded-surface', 'border', 'border-border', 'bg-surface', 'p-space-4')
    expect(section.querySelector('[data-slot="surface"]')).toBeNull()
    rerender(
      <Section header="Mail" aria-labelledby="override" className="border-0 bg-secondary p-0">
        Inbox
      </Section>,
    )
    expect(section).toHaveAttribute('aria-labelledby', 'override')
    expect(section.className).toBe(sectionVariants({ className: 'border-0 bg-secondary p-0' }))
    expect(section).toHaveClass('border-0', 'border-border', 'bg-secondary', 'p-0')
    expect(section).not.toHaveClass('border', 'bg-surface', 'p-space-4')
  })
})
