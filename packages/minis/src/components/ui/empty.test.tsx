import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Empty, emptyVariants } from './empty'

describe('Empty', () => {
  it('renders div with data-slot empty, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Empty ref={ref} id="x" className="text-muted-foreground">
        Nothing here
      </Empty>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'empty')
    expect(el).toHaveTextContent('Nothing here')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(emptyVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('renders title, description, and action slots', () => {
    const { getByText } = render(<Empty title="No mail" description="New messages land here" action="Refresh" />)
    expect(getByText('No mail')).toBeInTheDocument()
    expect(getByText('New messages land here')).toBeInTheDocument()
    expect(getByText('Refresh')).toBeInTheDocument()
    expect(getByText('No mail')).toHaveAttribute('data-slot', 'subheadline')
    expect(getByText('New messages land here')).toHaveAttribute('data-slot', 'caption')
  })

  it('renders the before slot above the title', () => {
    const { container, getByText } = render(<Empty before="Inbox" title="No mail" />)
    const before = container.querySelector('[data-slot="empty-before"]')
    expect(before).toHaveTextContent('Inbox')
    expect(before?.compareDocumentPosition(getByText('No mail'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })
})
