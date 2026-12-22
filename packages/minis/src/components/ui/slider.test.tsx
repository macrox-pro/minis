import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Slider, sliderVariants } from './slider'

describe('Slider', () => {
  it('renders input with data-slot slider, className, native props, and ref', () => {
    const ref = createRef<HTMLInputElement>()
    const { container } = render(<Slider type="range" ref={ref} id="x" className="text-muted-foreground" />)
    const el = container.firstElementChild as HTMLInputElement
    expect(el.tagName).toBe('INPUT')
    expect(el).toHaveAttribute('data-slot', 'slider')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(sliderVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('size defaults to md and each size applies its class', () => {
    const { container: def } = render(<Slider type="range" />)
    expect((def.firstElementChild as HTMLElement).className).toBe(sliderVariants({ size: 'md' }))
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(<Slider type="range" size={size} />)
      expect((container.firstElementChild as HTMLElement).className).toBe(sliderVariants({ size }))
    }
  })

  it('forwards the native step attribute', () => {
    const { container } = render(<Slider type="range" step={10} defaultValue={40} min={0} max={100} />)
    expect(container.firstElementChild).toHaveAttribute('step', '10')
    expect(container.firstElementChild).toHaveAttribute('value', '40')
  })

  it('applies typography tokens on the root and mounts no Typography slot', () => {
    const { container } = render(<Slider type="range" />)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toContain('text-(length:--minis-font-size-text)')
    expect(el.querySelector('[data-slot="text"]')).toBeNull()
    expect(el.querySelector('[data-slot="caption"]')).toBeNull()
  })

  it('renders before and after and keeps the native ref on the range input', () => {
    const ref = createRef<HTMLInputElement>()
    const { container, getByLabelText } = render(
      <Slider ref={ref} aria-label="Volume" before="Quiet" after="Loud" defaultValue={40} />,
    )
    expect(container.querySelector('[data-slot="slider-field"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="slider-before"]')).toHaveTextContent('Quiet')
    expect(container.querySelector('[data-slot="slider-after"]')).toHaveTextContent('Loud')
    expect(ref.current).toBe(getByLabelText('Volume'))
  })

  it('keeps a single native range when value is not a pair', () => {
    const onChange = vi.fn()
    const { container, getByLabelText } = render(
      <Slider aria-label="Volume" defaultValue={40} min={0} max={100} onChange={onChange} />,
    )
    const el = getByLabelText('Volume') as HTMLInputElement
    expect(el.tagName).toBe('INPUT')
    expect(el).toHaveAttribute('data-slot', 'slider')
    expect(container.querySelectorAll('[data-slot="slider-thumb"]')).toHaveLength(0)
    fireEvent.change(el, { target: { value: '55' } })
    expect(onChange).toHaveBeenCalled()
    expect(el).toHaveValue('55')
  })

  it('renders two thumbs when defaultValue is a pair', () => {
    const { getByLabelText, container } = render(
      <Slider aria-label="Price" defaultValue={[20, 80]} min={0} max={100} />,
    )
    const start = getByLabelText('Price minimum') as HTMLInputElement
    const end = getByLabelText('Price maximum') as HTMLInputElement
    expect(container.querySelector('[data-slot="slider"]')).toHaveAttribute('data-range')
    expect(container.querySelectorAll('[data-slot="slider-thumb"]')).toHaveLength(2)
    expect(start).toHaveValue('20')
    expect(end).toHaveValue('80')
  })

  it('calls onValueChange with the pair and keeps thumbs from crossing', () => {
    const onValueChange = vi.fn()
    const { getByLabelText } = render(
      <Slider aria-label="Price" defaultValue={[20, 80]} min={0} max={100} onValueChange={onValueChange} />,
    )
    fireEvent.change(getByLabelText('Price minimum'), { target: { value: '90' } })
    expect(onValueChange).toHaveBeenLastCalledWith([80, 80])
    expect(getByLabelText('Price minimum')).toHaveValue('80')
    fireEvent.change(getByLabelText('Price maximum'), { target: { value: '40' } })
    expect(onValueChange).toHaveBeenLastCalledWith([80, 80])
    expect(getByLabelText('Price maximum')).toHaveValue('80')
    fireEvent.change(getByLabelText('Price maximum'), { target: { value: '95' } })
    expect(onValueChange).toHaveBeenLastCalledWith([80, 95])
    expect(getByLabelText('Price maximum')).toHaveValue('95')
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

  it('forwards native step on a range Slider', () => {
    const { getByLabelText } = render(<Slider aria-label="Price" defaultValue={[20, 80]} min={0} max={100} step={10} />)
    expect(getByLabelText('Price minimum')).toHaveAttribute('step', '10')
    expect(getByLabelText('Price maximum')).toHaveAttribute('step', '10')
  })

  it('keeps the native ref on the start thumb of a range Slider', () => {
    const ref = createRef<HTMLInputElement>()
    const { getByLabelText } = render(
      <Slider ref={ref} aria-label="Price" defaultValue={[20, 80]} before="Low" after="High" />,
    )
    expect(ref.current).toBe(getByLabelText('Price minimum'))
  })
})
