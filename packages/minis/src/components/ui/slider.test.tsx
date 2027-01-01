import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Field } from './field'
import { Slider } from './slider'

describe('Slider', () => {
  it('forwards the native step attribute in single and range modes', () => {
    const single = render(<Slider type="range" step={10} defaultValue={40} min={0} max={100} />)
    expect(single.getByRole('slider')).toHaveAttribute('step', '10')
    expect(single.getByRole('slider')).toHaveValue('40')
    single.unmount()

    const range = render(<Slider aria-label="Price" defaultValue={[20, 80]} min={0} max={100} step={10} />)
    expect(range.getByLabelText('Price minimum')).toHaveAttribute('step', '10')
    expect(range.getByLabelText('Price maximum')).toHaveAttribute('step', '10')
  })

  it('keeps a single native range and reports scalar changes', () => {
    const onChange = vi.fn()
    const onValueChange = vi.fn()
    const { container, getByLabelText } = render(
      <Slider
        aria-label="Volume"
        defaultValue={40}
        min={0}
        max={100}
        onChange={onChange}
        onValueChange={onValueChange}
      />,
    )
    const el = getByLabelText('Volume') as HTMLInputElement
    expect(el.tagName).toBe('INPUT')
    expect(el).toHaveAttribute('data-slot', 'slider-thumb')
    expect(container.querySelector('[data-slot="slider"]')).not.toHaveAttribute('data-range')
    expect(container.querySelectorAll('[data-slot="slider-thumb"]')).toHaveLength(1)
    fireEvent.change(el, { target: { value: '55' } })
    expect(onChange).toHaveBeenCalled()
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith(55)
    expect(el).toHaveValue('55')
    expect(container.querySelector('[data-slot="slider-range"]')).toHaveStyle({ width: '55%' })
  })

  it('renders before and after and keeps the native ref on the single input and range start thumb', () => {
    const singleRef = createRef<HTMLInputElement>()
    const single = render(<Slider ref={singleRef} aria-label="Volume" before="Quiet" after="Loud" defaultValue={40} />)
    expect(single.container.querySelector('[data-slot="slider-field"]')).not.toBeNull()
    expect(single.container.querySelector('[data-slot="slider-before"]')).toHaveTextContent('Quiet')
    expect(single.container.querySelector('[data-slot="slider-after"]')).toHaveTextContent('Loud')
    expect(singleRef.current).toBe(single.getByLabelText('Volume'))
    single.unmount()

    const rangeRef = createRef<HTMLInputElement>()
    const range = render(<Slider ref={rangeRef} aria-label="Price" defaultValue={[20, 80]} before="Low" after="High" />)
    expect(range.container.querySelector('[data-slot="slider-field"]')).not.toBeNull()
    expect(range.container.querySelector('[data-slot="slider-before"]')).toHaveTextContent('Low')
    expect(range.container.querySelector('[data-slot="slider-after"]')).toHaveTextContent('High')
    expect(rangeRef.current).toBe(range.getByLabelText('Price minimum'))
  })

  it('renders two thumbs when defaultValue is a pair and keeps them from crossing', () => {
    const onValueChange = vi.fn()
    const { container, getByLabelText } = render(
      <Slider aria-label="Price" defaultValue={[20, 80]} min={0} max={100} onValueChange={onValueChange} />,
    )
    expect(container.querySelector('[data-slot="slider"]')).toHaveAttribute('data-range')
    expect(container.querySelectorAll('[data-slot="slider-thumb"]')).toHaveLength(2)
    expect(getByLabelText('Price minimum')).toHaveValue('20')
    expect(getByLabelText('Price maximum')).toHaveValue('80')

    fireEvent.change(getByLabelText('Price minimum'), { target: { value: '90' } })
    expect(onValueChange).toHaveBeenLastCalledWith([80, 80])
    expect(getByLabelText('Price minimum')).toHaveValue('80')
    fireEvent.change(getByLabelText('Price maximum'), { target: { value: '40' } })
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(getByLabelText('Price maximum')).toHaveValue('80')
    fireEvent.change(getByLabelText('Price maximum'), { target: { value: '95' } })
    expect(onValueChange).toHaveBeenLastCalledWith([80, 95])
    expect(onValueChange).toHaveBeenCalledTimes(2)
    expect(getByLabelText('Price maximum')).toHaveValue('95')
  })

  it('adds unique minimum and maximum suffixes to explicit and Field labels', () => {
    const { getByRole, getAllByRole } = render(
      <>
        <span id="explicit-price">Explicit price</span>
        <Slider aria-labelledby="explicit-price" defaultValue={[10, 90]} />
        <Field label="First price">
          <Slider defaultValue={[20, 80]} />
        </Field>
        <Field label="Second price">
          <Slider defaultValue={[30, 70]} />
        </Field>
      </>,
    )

    expect(getByRole('slider', { name: 'Explicit price minimum' })).not.toHaveAttribute('aria-label')
    expect(getByRole('slider', { name: 'Explicit price maximum' })).not.toHaveAttribute('aria-label')
    expect(getByRole('slider', { name: 'First price minimum' })).not.toHaveAttribute('aria-label')
    expect(getByRole('slider', { name: 'First price maximum' })).not.toHaveAttribute('aria-label')
    expect(getByRole('slider', { name: 'Second price minimum' })).not.toHaveAttribute('aria-label')
    expect(getByRole('slider', { name: 'Second price maximum' })).not.toHaveAttribute('aria-label')

    const labelledThumbs = getAllByRole('slider').map((thumb) => thumb.getAttribute('aria-labelledby'))
    expect(labelledThumbs).toHaveLength(6)
    expect(new Set(labelledThumbs).size).toBe(6)
  })

  it('uses getAriaLabel as the complete localized range-thumb name', () => {
    const getAriaLabel = vi.fn((index: 0 | 1) => (index === 0 ? 'Lower price' : 'Upper price'))
    const { getByRole } = render(<Slider aria-label="Price" defaultValue={[20, 80]} getAriaLabel={getAriaLabel} />)

    const lower = getByRole('slider', { name: 'Lower price' })
    const upper = getByRole('slider', { name: 'Upper price' })
    expect(lower).toHaveAttribute('aria-label', 'Lower price')
    expect(upper).toHaveAttribute('aria-label', 'Upper price')
    expect(lower).not.toHaveAttribute('aria-labelledby')
    expect(upper).not.toHaveAttribute('aria-labelledby')
    expect(getAriaLabel).toHaveBeenNthCalledWith(1, 0)
    expect(getAriaLabel).toHaveBeenNthCalledWith(2, 1)
  })

  it('stays controlled when value is a pair', () => {
    const onValueChange = vi.fn()
    const { getByLabelText, rerender } = render(
      <Slider aria-label="Price" value={[10, 30]} min={0} max={100} onValueChange={onValueChange} />,
    )
    fireEvent.change(getByLabelText('Price maximum'), { target: { value: '50' } })
    expect(onValueChange).toHaveBeenCalledWith([10, 50])
    expect(getByLabelText('Price maximum')).toHaveValue('30')
    rerender(<Slider aria-label="Price" value={[10, 50]} min={0} max={100} onValueChange={onValueChange} />)
    expect(getByLabelText('Price maximum')).toHaveValue('50')
  })

  it('keeps an uncontrolled value and pair inside the current bounds', () => {
    const single = render(<Slider aria-label="Volume" defaultValue={80} min={0} max={100} />)
    expect(single.getByLabelText('Volume')).toHaveValue('80')
    single.rerender(<Slider aria-label="Volume" defaultValue={80} min={0} max={50} />)
    expect(single.getByLabelText('Volume')).toHaveValue('50')
    expect(single.container.querySelector('[data-slot="slider-range"]')).toHaveStyle({ width: '100%' })
    single.unmount()

    const pair = render(<Slider aria-label="Price" defaultValue={[60, 80]} min={0} max={100} />)
    expect(pair.getByLabelText('Price minimum')).toHaveValue('60')
    pair.rerender(<Slider aria-label="Price" defaultValue={[60, 80]} min={0} max={50} />)
    expect(pair.getByLabelText('Price minimum')).toHaveValue('50')
    expect(pair.getByLabelText('Price maximum')).toHaveValue('50')
    const fill = pair.container.querySelector('[data-slot="slider-range"]') as HTMLElement
    expect(fill.style.left).toBe('100%')
    expect(fill.style.width).toBe('0%')
  })

  it('keeps the native input focusable and forwards focus and blur to both range thumbs', () => {
    const single = render(<Slider aria-label="Volume" defaultValue={40} min={0} max={100} />)
    const el = single.getByLabelText('Volume') as HTMLInputElement
    el.focus()
    expect(el).toHaveFocus()
    fireEvent.keyDown(el, { key: 'ArrowRight' })
    expect(el).toHaveAttribute('type', 'range')
    single.unmount()

    const onBlur = vi.fn()
    const onFocus = vi.fn()
    const range = render(
      <Slider aria-label="Price" defaultValue={[20, 80]} min={0} max={100} onBlur={onBlur} onFocus={onFocus} />,
    )
    const start = range.getByLabelText('Price minimum')
    const end = range.getByLabelText('Price maximum')

    fireEvent.focus(start)
    fireEvent.blur(start)
    fireEvent.focus(end)
    fireEvent.blur(end)

    expect(onFocus).toHaveBeenCalledTimes(2)
    expect(onBlur).toHaveBeenCalledTimes(2)
  })

  it('does not pass onValueChange to the input', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { getByLabelText } = render(
      <Slider aria-label="Volume" defaultValue={40} min={0} max={100} onValueChange={() => {}} />,
    )
    const el = getByLabelText('Volume') as HTMLInputElement
    fireEvent.change(el, { target: { value: '55' } })

    expect(el.hasAttribute('onvaluechange')).toBe(false)
    expect(consoleError).not.toHaveBeenCalled()
    consoleError.mockRestore()
  })

  it('keeps the track in sync with the native midpoint for a non-finite scalar', () => {
    const { getByRole, container } = render(<Slider min={10} max={30} value={Number.NaN} />)
    expect(getByRole('slider')).toHaveValue('20')
    expect(container.querySelector('[data-slot="slider-range"]')).toHaveStyle({ width: '50%' })
  })

  it('passes the same shared attributes to both range inputs and keeps id on the start thumb', () => {
    const { getByLabelText } = render(
      <Slider
        value={[80, 20]}
        name="price"
        id="range"
        aria-label="Price"
        aria-describedby="hint"
        aria-invalid
        disabled
      />,
    )
    const start = getByLabelText('Price minimum')
    const end = getByLabelText('Price maximum')
    expect(start).toHaveAttribute('id', 'range')
    expect(end).not.toHaveAttribute('id')
    expect(start).toHaveValue('20')
    expect(end).toHaveValue('80')
    for (const thumb of [start, end]) {
      expect(thumb).toBeDisabled()
      expect(thumb).toHaveAttribute('name', 'price')
      expect(thumb).toHaveAttribute('aria-describedby', 'hint')
      expect(thumb).toHaveAttribute('aria-invalid', 'true')
    }
  })

  it('aligns the track, native inputs and external form with valid steps', () => {
    const { container, getByRole, rerender } = render(<Slider min={0} max={10} step={3} value={5} />)
    expect(getByRole('slider')).toHaveValue('6')
    expect(container.querySelector('[data-slot=slider-range]')).toHaveStyle({ width: '60%' })
    rerender(
      <>
        <form id="external" />
        <Slider form="external" name="price" min={0} max={10} step={3} value={[5, 10]} />
      </>,
    )
    expect(new FormData(container.querySelector('form')!).getAll('price')).toEqual(['6', '9'])
    rerender(<Slider min={0.1} max={1} step={0.1} value={0.35} />)
    expect(getByRole('slider')).toHaveValue('0.4')
    rerender(<Slider min={0.1} max={1} step="any" value={0.35} />)
    expect(getByRole('slider')).toHaveValue('0.35')
  })

  it('retains an uncontrolled thumb when icons change', () => {
    const { getByRole, rerender } = render(<Slider defaultValue={20} />)
    const thumb = getByRole('slider')
    thumb.focus()
    fireEvent.change(thumb, { target: { value: '70' } })
    rerender(<Slider before="Volume" defaultValue={20} />)
    expect(getByRole('slider')).toHaveValue('70')
    expect(thumb).toHaveFocus()
  })
})
