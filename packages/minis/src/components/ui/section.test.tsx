import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Section } from './section'

describe('Section', () => {
  it('names the section from a text header and keeps custom headers unwrapped', () => {
    const first = render(<Section header="Mail">Inbox</Section>)
    expect(first.getByRole('region', { name: 'Mail' })).toBe(first.getByRole('region'))
    first.unmount()

    const custom = render(<Section header={<p data-testid="custom-header">Custom header</p>}>Inbox</Section>)
    expect(custom.getByRole('region', { name: 'Custom header' })).toBe(custom.getByRole('region'))
    expect(custom.queryByRole('heading')).toBeNull()
  })

  it('renders a component footer after the children', () => {
    const { container, getByRole } = render(
      <Section header="Mail" footer={<button type="button">Clear</button>}>
        Inbox
      </Section>,
    )
    const root = container.firstElementChild as HTMLElement
    const button = getByRole('button', { name: 'Clear' })
    expect(button.closest('[data-slot="section-footer"]')).not.toBeNull()
    expect(root.lastElementChild).toContainElement(button)
  })
})
