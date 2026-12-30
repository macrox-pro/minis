import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { PinInput } from './pin-input'

describe('PinInput', () => {
  it('renders digit cells and reports the combined value', () => {
    const onValueChange = vi.fn()
    const { getByLabelText, container } = render(<PinInput length={4} onValueChange={onValueChange} />)
    expect(container.querySelector('[data-slot="pin-input"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="pin-input-cell"]')).toHaveClass('shrink-0')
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

  it('puts ref and id on the first cell', () => {
    const ref = createRef<HTMLInputElement>()
    const { getAllByLabelText } = render(<PinInput length={4} ref={ref} id="code" />)
    const first = getAllByLabelText('Digit 1 of 4')[0] as HTMLInputElement
    const second = getAllByLabelText('Digit 2 of 4')[0] as HTMLInputElement

    expect(ref.current).toBe(first)
    expect(first).toHaveAttribute('id', 'code')
    expect(second).not.toHaveAttribute('id')
  })

  it('blurs once when focus leaves the group', () => {
    const onBlur = vi.fn()
    const { getAllByLabelText } = render(<PinInput length={4} onBlur={onBlur} />)
    const first = getAllByLabelText('Digit 1 of 4')[0] as HTMLInputElement
    const second = getAllByLabelText('Digit 2 of 4')[0] as HTMLInputElement

    fireEvent.blur(first, { relatedTarget: second })
    expect(onBlur).not.toHaveBeenCalled()

    fireEvent.blur(second)
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('does not submit a disabled PinInput', () => {
    const { container } = render(
      <form>
        <PinInput name="pin" length={4} defaultValue="1234" disabled />
      </form>,
    )
    const form = container.querySelector('form') as HTMLFormElement

    expect(document.querySelector('input[type="hidden"][name="pin"]')).toBeDisabled()
    expect(Array.from(new FormData(form))).toEqual([])
  })

  it('submits only the visible digits after the length shrinks', () => {
    const { container, rerender } = render(
      <form>
        <PinInput name="pin" length={4} defaultValue="1234" />
      </form>,
    )
    const form = container.querySelector('form') as HTMLFormElement
    expect(Array.from(new FormData(form))).toEqual([['pin', '1234']])

    rerender(
      <form>
        <PinInput name="pin" length={2} defaultValue="1234" />
      </form>,
    )

    const cells = [...container.querySelectorAll('[data-slot="pin-input-cell"]')] as HTMLInputElement[]
    expect(cells.map((cell) => cell.value)).toEqual(['1', '2'])
    expect(Array.from(new FormData(form))).toEqual([['pin', '12']])
  })

  it('keeps the first cell ref attached across edits and runs its cleanup on unmount', () => {
    const cleanup = vi.fn()
    const ref = vi.fn(() => cleanup)
    const { getByLabelText, unmount } = render(<PinInput ref={ref} />)
    const first = getByLabelText('Digit 1 of 4')
    fireEvent.change(first, { target: { value: '2' } })
    expect(ref).toHaveBeenCalledExactlyOnceWith(first)
    expect(cleanup).not.toHaveBeenCalled()
    unmount()
    expect(cleanup).toHaveBeenCalledTimes(1)
  })

  it('ignores paste on disabled cells', () => {
    const onValueChange = vi.fn()
    const { getByLabelText } = render(<PinInput disabled defaultValue="1234" onValueChange={onValueChange} />)
    const first = getByLabelText('Digit 1 of 4')
    fireEvent.paste(first, { clipboardData: { getData: () => '9876' } })
    expect(onValueChange).not.toHaveBeenCalled()
    expect(first).toHaveValue('1')
  })

  it('keeps the cell count and focus usable when length is not finite', () => {
    const { getByLabelText } = render(<PinInput length={Number.NaN} />)
    fireEvent.change(getByLabelText('Digit 1 of 4'), { target: { value: '1' } })
    expect(getByLabelText('Digit 2 of 4')).toHaveFocus()
  })
  it('respects cancelled paste and delete and keeps edits contiguous', () => {
    const change = vi.fn()
    const { getAllByRole, rerender } = render(
      <PinInput
        defaultValue="12"
        onKeyDown={(e) => e.preventDefault()}
        onPaste={(e) => e.preventDefault()}
        onValueChange={change}
      />,
    )
    const cells = getAllByRole('textbox')
    fireEvent.keyDown(cells[0]!, { key: 'Backspace' })
    fireEvent.paste(cells[0]!, { clipboardData: { getData: () => '1234' } })
    expect(change).not.toHaveBeenCalled()
    rerender(<PinInput onValueChange={change} />)
    cells[3]!.focus()
    expect(cells[2]).toHaveFocus()
    fireEvent.change(cells[2]!, { target: { value: '3' } })
    expect(change).toHaveBeenCalledWith('123')
    expect(cells[3]).toHaveFocus()
  })
})
