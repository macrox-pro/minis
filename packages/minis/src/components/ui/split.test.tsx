import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Split, splitVariants } from './split'

describe('Split', () => {
  it('renders div with data-slot split, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Split ref={ref} id="x" className="text-muted-foreground" menu="Menu" content="Content" />,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'split')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(splitVariants().base({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('places menu and content in named slots', () => {
    const { container, getByText } = render(<Split menu="Inbox" content="Message" />)
    expect(container.querySelector('[data-slot="split-menu"]')).toHaveTextContent('Inbox')
    expect(container.querySelector('[data-slot="split-content"]')).toHaveTextContent('Message')
    expect(getByText('Inbox')).toBeInTheDocument()
  })

  it('stacks by default and becomes a row from the md width', () => {
    const { container } = render(<Split menu="Menu" content="Content" />)
    const root = container.firstElementChild as HTMLElement
    expect(root.className).toContain('flex-col')
    expect(root.className).toContain('md:flex-row')
    expect(container.querySelector('[data-slot="split-menu"]')?.className).toContain('md:w-56')
    expect(container.querySelector('[data-slot="split-menu"]')?.className).toContain('bg-background')
  })
})
