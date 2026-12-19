import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { ActionSheet, actionSheetVariants } from './action-sheet'

describe('ActionSheet', () => {
  it('renders div with data-slot action-sheet, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <ActionSheet ref={ref} id="x" className="text-muted-foreground">
        Action
      </ActionSheet>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'action-sheet')
    expect(el).toHaveTextContent('Action')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(actionSheetVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })
})
