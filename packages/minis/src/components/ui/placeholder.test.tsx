import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Placeholder } from './placeholder'

describe('Placeholder', () => {
  it('renders the visual before the header, description and action', () => {
    const { getByRole, getByText } = render(
      <Placeholder
        header="Nothing here"
        description="New items will show up in this list."
        action={<button type="button">Refresh</button>}
      >
        <span data-testid="visual" />
      </Placeholder>,
    )
    const root = getByText('Nothing here').closest('[data-slot="placeholder"]')!
    expect(Array.from(root.children).map((node) => node.getAttribute('data-slot'))).toEqual([
      'placeholder-visual',
      'placeholder-copy',
      'placeholder-action',
    ])

    const copy = root.querySelector('[data-slot="placeholder-copy"]')!
    expect(Array.from(copy.children).map((node) => node.getAttribute('data-slot'))).toEqual([
      'placeholder-header',
      'placeholder-description',
    ])
    expect(copy.querySelector('[data-slot="placeholder-header"] [data-slot="title"]')).toHaveTextContent('Nothing here')
    expect(copy.querySelector('[data-slot="placeholder-description"]')).toHaveTextContent(
      'New items will show up in this list.',
    )
    expect(getByRole('button', { name: 'Refresh' })).toBeInTheDocument()
    expect(root.querySelector('[data-testid="visual"]')).toBeInTheDocument()
  })

  it('omits optional slots that are not supplied', () => {
    const { container } = render(<Placeholder description="Only copy" />)
    const root = container.querySelector('[data-slot="placeholder"]')!
    expect(root.querySelector('[data-slot="placeholder-visual"]')).toBeNull()
    expect(root.querySelector('[data-slot="placeholder-header"]')).toBeNull()
    expect(root.querySelector('[data-slot="placeholder-description"]')).toHaveTextContent('Only copy')
    expect(root.querySelector('[data-slot="placeholder-action"]')).toBeNull()
  })
})
