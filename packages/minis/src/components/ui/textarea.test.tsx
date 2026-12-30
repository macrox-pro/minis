import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Textarea } from './textarea'

describe('Textarea', () => {
  it('preserves focus, value and the native node across decoration changes', () => {
    const control = (after?: string) => <Textarea aria-label="Notes" after={after} />
    const { container, getByLabelText, rerender } = render(control())
    const node = getByLabelText('Notes') as HTMLTextAreaElement
    node.focus()
    fireEvent.change(node, { target: { value: 'B' } })

    rerender(control('More'))
    expect(container.querySelector('[data-slot="textarea-field"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="textarea-after"]')).toHaveTextContent('More')
    expect(node).toHaveFocus()

    rerender(control())
    expect(node).toHaveFocus()
    expect(node).toHaveValue('B')
  })
})
