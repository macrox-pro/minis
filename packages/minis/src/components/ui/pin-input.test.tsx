import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { PinInput } from './pin-input'

describe('PinInput', () => {
  it('renders digit cells and reports the combined value', () => {
    const onValueChange = vi.fn()
    const { getByLabelText, container } = render(<PinInput length={4} onValueChange={onValueChange} />)
    expect(container.querySelector('[data-slot="pin-input"]')).not.toBeNull()
    fireEvent.change(getByLabelText('Digit 1 of 4'), { target: { value: '1' } })
    fireEvent.change(getByLabelText('Digit 2 of 4'), { target: { value: '2' } })
    expect(onValueChange).toHaveBeenLastCalledWith('12')
  })

  it('fills cells from a paste', () => {
    const onValueChange = vi.fn()
    const { getByLabelText } = render(<PinInput length={4} onValueChange={onValueChange} />)
    fireEvent.paste(getByLabelText('Digit 1 of 4'), { clipboardData: { getData: () => '98a76' } })
    expect(onValueChange).toHaveBeenCalledWith('9876')
  })

  it('renders before and after beside the digit cells', () => {
    const { container } = render(<PinInput before="Lock" after="Help" />)
    expect(container.querySelector('[data-slot="pin-input-before"]')).toHaveTextContent('Lock')
    expect(container.querySelector('[data-slot="pin-input-after"]')).toHaveTextContent('Help')
  })
})
