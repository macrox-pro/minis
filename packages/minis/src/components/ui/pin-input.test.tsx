import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { PinInput } from './pin-input'

describe('PinInput', () => {
  it('fills cells and reports the combined value', () => {
    const onValueChange = vi.fn()
    const { getByLabelText } = render(<PinInput length={4} onValueChange={onValueChange} />)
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

  it('does not submit a disabled PinInput or accept paste', () => {
    const onValueChange = vi.fn()
    const { container, getByLabelText } = render(
      <form>
        <PinInput name="pin" length={4} defaultValue="1234" disabled onValueChange={onValueChange} />
      </form>,
    )
    const form = container.querySelector('form') as HTMLFormElement
    const first = getByLabelText('Digit 1 of 4') as HTMLInputElement

    expect(document.querySelector('input[type="hidden"][name="pin"]')).toBeDisabled()
    expect(Array.from(new FormData(form))).toEqual([])
    fireEvent.paste(first, { clipboardData: { getData: () => '9876' } })
    expect(onValueChange).not.toHaveBeenCalled()
    expect(first).toHaveValue('1')
  })

  it('submits only the visible digits after the length shrinks', () => {
    const onValueChange = vi.fn()
    const { container, rerender } = render(
      <form>
        <PinInput name="pin" length={4} defaultValue="1234" onValueChange={onValueChange} />
      </form>,
    )
    const form = container.querySelector('form') as HTMLFormElement
    expect(Array.from(new FormData(form))).toEqual([['pin', '1234']])

    rerender(
      <form>
        <PinInput name="pin" length={2} defaultValue="1234" onValueChange={onValueChange} />
      </form>,
    )

    const cells = [...container.querySelectorAll('[data-slot="pin-input-cell"]')] as HTMLInputElement[]
    expect(cells.map((cell) => cell.value)).toEqual(['1', '2'])
    expect(Array.from(new FormData(form))).toEqual([['pin', '12']])
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('12')

    rerender(
      <form>
        <PinInput name="pin" length={4} defaultValue="1234" onValueChange={onValueChange} />
      </form>,
    )
    expect(
      [...container.querySelectorAll('[data-slot="pin-input-cell"]')].map((cell) => (cell as HTMLInputElement).value),
    ).toEqual(['1', '2', '', ''])
    expect(Array.from(new FormData(form))).toEqual([['pin', '12']])
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('12')
  })

  it('notifies controlled callers once with the truncated value and keeps it after the parent adopts it', () => {
    const onValueChange = vi.fn()
    const view = render(
      <form>
        <PinInput name="pin" length={4} value="1234" onValueChange={onValueChange} />
      </form>,
    )
    expect(onValueChange).not.toHaveBeenCalled()

    view.rerender(
      <form>
        <PinInput name="pin" length={2} value="1234" onValueChange={onValueChange} />
      </form>,
    )
    expect(
      [...view.container.querySelectorAll('[data-slot="pin-input-cell"]')].map(
        (cell) => (cell as HTMLInputElement).value,
      ),
    ).toEqual(['1', '2'])
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('12')
    expect([...new FormData(view.container.querySelector('form') as HTMLFormElement)]).toEqual([['pin', '12']])

    view.rerender(
      <form>
        <PinInput name="pin" length={2} value="12" onValueChange={onValueChange} />
      </form>,
    )
    view.rerender(
      <form>
        <PinInput name="pin" length={4} value="12" onValueChange={onValueChange} />
      </form>,
    )
    expect(
      [...view.container.querySelectorAll('[data-slot="pin-input-cell"]')].map(
        (cell) => (cell as HTMLInputElement).value,
      ),
    ).toEqual(['1', '2', '', ''])
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('12')
  })

  it('uses a per-input accessible label getter without forwarding it to the group', () => {
    const getDigitLabel = vi.fn((index: number, count: number) => `Code ${index + 1} / ${count}`)
    const { container, getByLabelText } = render(<PinInput getDigitLabel={getDigitLabel} />)

    expect(getByLabelText('Code 1 / 4')).toBeInTheDocument()
    expect(getDigitLabel).toHaveBeenCalledWith(0, 4)
    expect(container.querySelector('[data-slot="pin-input"]')).not.toHaveAttribute('getdigitlabel')
  })

  it('keeps the first cell id and callback ref attached until cleanup on unmount', () => {
    const cleanup = vi.fn()
    const ref = vi.fn(() => cleanup)
    const { getAllByLabelText, getByLabelText, unmount } = render(<PinInput ref={ref} id="code" />)
    const first = getByLabelText('Digit 1 of 4') as HTMLInputElement
    const second = getAllByLabelText('Digit 2 of 4')[0] as HTMLInputElement

    expect(ref).toHaveBeenCalledExactlyOnceWith(first)
    expect(first).toHaveAttribute('id', 'code')
    expect(second).not.toHaveAttribute('id')
    fireEvent.change(first, { target: { value: '2' } })
    expect(ref).toHaveBeenCalledExactlyOnceWith(first)
    expect(cleanup).not.toHaveBeenCalled()
    unmount()
    expect(cleanup).toHaveBeenCalledTimes(1)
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
