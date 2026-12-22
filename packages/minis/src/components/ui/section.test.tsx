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

  it('labels the section from title', () => {
    const { getByRole } = render(<Section title="Mail">Inbox</Section>)
    expect(getByRole('heading', { name: 'Mail' })).toHaveAttribute('data-slot', 'subheadline')
    expect(getByRole('heading', { name: 'Mail' }).closest('[data-slot="section-title"]')).not.toBeNull()
  })
})
