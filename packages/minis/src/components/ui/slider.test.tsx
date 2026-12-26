import { fireEvent, render } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Slider, sliderVariants } from './slider'

const storybookSliderStories = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../../../../storybook/.storybook/slider.stories.tsx'),
  'utf8',
)

function expectSharedLook(container: HTMLElement) {
  const root = container.querySelector('[data-slot="slider"]') as HTMLElement
  const track = container.querySelector('[data-slot="slider-track"]') as HTMLElement
  const fill = container.querySelector('[data-slot="slider-range"]') as HTMLElement
  const thumbs = [...container.querySelectorAll('[data-slot="slider-thumb"]')] as HTMLInputElement[]

  expect(root).not.toBeNull()
  expect(root.tagName).toBe('SPAN')
  expect(track).not.toBeNull()
  expect(track.className).toContain('h-1')
  expect(track.className).toContain('rounded-full')
  expect(track.className).toContain('bg-secondary')
  expect(fill).not.toBeNull()
  expect(fill.className).toContain('h-1')
  expect(fill.className).toContain('rounded-full')
  expect(fill.className).toContain('bg-primary')
  expect(thumbs.length).toBeGreaterThan(0)
  for (const thumb of thumbs) {
    expect(thumb.tagName).toBe('INPUT')
    expect(thumb).toHaveAttribute('type', 'range')
    expect(thumb.className).toContain('appearance-none')
    expect(thumb.className).toContain('outline-none')
    expect(thumb.className).toContain('focus-visible:ring-2')
    expect(thumb.className).toContain('focus-visible:ring-ring')
    expect(thumb.className).toContain('[&::-webkit-slider-thumb]:size-icon-md')
    expect(thumb.className).toContain('[&::-moz-range-thumb]:size-icon-md')
    expect(thumb.className).toContain('[&::-webkit-slider-runnable-track]:bg-transparent')
    expect(thumb.className).not.toContain('accent-primary')
  }
}

describe('Slider', () => {
  it('renders the custom slider root, className, native props, and ref', () => {
    const ref = createRef<HTMLInputElement>()
    const { container } = render(<Slider type="range" ref={ref} id="x" className="text-muted-foreground" />)
    const root = container.querySelector('[data-slot=slider]') as HTMLElement
    const thumb = container.querySelector('[data-slot="slider-thumb"]') as HTMLInputElement
    expect(root.tagName).toBe('SPAN')
    expect(root).toHaveAttribute('data-slot', 'slider')
    expect(root.className).toBe(sliderVariants({ className: 'text-muted-foreground' }))
    expect(thumb).toHaveAttribute('id', 'x')
    expect(ref.current).toBe(thumb)
  })

  it('size defaults to md and each size applies its class', () => {
    const { container: def } = render(<Slider type="range" />)
    expect((def.querySelector('[data-slot=slider]') as HTMLElement).className).toBe(sliderVariants({ size: 'md' }))
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(<Slider type="range" size={size} />)
      expect((container.querySelector('[data-slot=slider]') as HTMLElement).className).toBe(sliderVariants({ size }))
    }
  })

  it('forwards the native step attribute', () => {
    const { getByRole } = render(<Slider type="range" step={10} defaultValue={40} min={0} max={100} />)
    expect(getByRole('slider')).toHaveAttribute('step', '10')
    expect(getByRole('slider')).toHaveValue('40')
  })

  it('applies typography tokens on the root and mounts no Typography slot', () => {
    const { container } = render(<Slider type="range" />)
    const el = container.querySelector('[data-slot=slider]') as HTMLElement
    expect(el.className).toContain('text-size-body')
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
    expect(el).toHaveAttribute('data-slot', 'slider-thumb')
    expect(container.querySelector('[data-slot="slider"]')).not.toHaveAttribute('data-range')
    expect(container.querySelectorAll('[data-slot="slider-thumb"]')).toHaveLength(1)
    fireEvent.change(el, { target: { value: '55' } })
    expect(onChange).toHaveBeenCalled()
    expect(el).toHaveValue('55')
    expect(container.querySelector('[data-slot="slider-range"]')).toHaveStyle({ width: '55%' })
  })

  it('paints the same track, thumb, and focus treatment for single and range', () => {
    const single = render(<Slider aria-label="Volume" defaultValue={40} min={0} max={100} />)
    expectSharedLook(single.container)
    expect(single.container.querySelectorAll('[data-slot="slider-thumb"]')).toHaveLength(1)
    single.unmount()

    const range = render(<Slider aria-label="Price" defaultValue={[20, 80]} min={0} max={100} />)
    expectSharedLook(range.container)
    expect(range.container.querySelectorAll('[data-slot="slider-thumb"]')).toHaveLength(2)
    expect(range.container.querySelector('[data-slot="slider-range"]')).toHaveStyle({
      left: '20%',
      width: '60%',
    })
  })

  it('keeps the native range input keyboard-focusable', () => {
    const { getByLabelText } = render(<Slider aria-label="Volume" defaultValue={40} min={0} max={100} />)
    const el = getByLabelText('Volume') as HTMLInputElement
    el.focus()
    expect(el).toHaveFocus()
    fireEvent.keyDown(el, { key: 'ArrowRight' })
    expect(el).toHaveAttribute('type', 'range')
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

  it('wraps a range Slider with before and after and reports pair changes', () => {
    const onValueChange = vi.fn()
    const { container, getByLabelText } = render(
      <Slider
        aria-label="Price"
        defaultValue={[20, 80]}
        min={0}
        max={100}
        before="Low"
        after="High"
        onValueChange={onValueChange}
      />,
    )
    expect(container.querySelector('[data-slot="slider-field"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="slider-before"]')).toHaveTextContent('Low')
    expect(container.querySelector('[data-slot="slider-after"]')).toHaveTextContent('High')
    expect(container.querySelectorAll('[data-slot="slider-thumb"]')).toHaveLength(2)
    expectSharedLook(container)
    fireEvent.change(getByLabelText('Price maximum'), { target: { value: '70' } })
    expect(onValueChange).toHaveBeenLastCalledWith([20, 70])
    expect(getByLabelText('Price maximum')).toHaveValue('70')
  })

  it('keeps the RangeWithIcons story on the pair API with Storybook-only icons', () => {
    expect(storybookSliderStories).toContain('export const RangeWithIcons')
    expect(storybookSliderStories).toContain('defaultValue={[20, 80]}')
    expect(storybookSliderStories).toContain("from '@tabler/icons-react'")
    expect(storybookSliderStories).toContain('before={<IconVolumeOff aria-hidden="true" />}')
    expect(storybookSliderStories).toContain('after={<IconVolume aria-hidden="true" />}')
  })

  it('emits onValueChange with a number for a single thumb', () => {
    const onValueChange = vi.fn()
    const { getByLabelText } = render(
      <Slider aria-label="Volume" defaultValue={40} min={0} max={100} onValueChange={onValueChange} />,
    )
    fireEvent.change(getByLabelText('Volume'), { target: { value: '55' } })

    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith(55)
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

  it('forwards blur and focus to both range thumbs', () => {
    const onBlur = vi.fn()
    const onFocus = vi.fn()
    const { getByLabelText } = render(
      <Slider aria-label="Price" defaultValue={[20, 80]} min={0} max={100} onBlur={onBlur} onFocus={onFocus} />,
    )
    const start = getByLabelText('Price minimum')
    const end = getByLabelText('Price maximum')

    fireEvent.focus(start)
    fireEvent.blur(start)
    fireEvent.focus(end)
    fireEvent.blur(end)

    expect(onFocus).toHaveBeenCalledTimes(2)
    expect(onBlur).toHaveBeenCalledTimes(2)
  })

  it('keeps an uncontrolled value inside the current bounds', () => {
    const { container, getByLabelText, rerender } = render(
      <Slider aria-label="Volume" defaultValue={80} min={0} max={100} />,
    )
    expect(getByLabelText('Volume')).toHaveValue('80')

    rerender(<Slider aria-label="Volume" defaultValue={80} min={0} max={50} />)

    expect(getByLabelText('Volume')).toHaveValue('50')
    expect((container.querySelector('[data-slot="slider-range"]') as HTMLElement).style.width).toBe('100%')
  })

  it('keeps an uncontrolled pair inside the current bounds', () => {
    const { container, getByLabelText, rerender } = render(
      <Slider aria-label="Price" defaultValue={[60, 80]} min={0} max={100} />,
    )
    expect(getByLabelText('Price minimum')).toHaveValue('60')

    rerender(<Slider aria-label="Price" defaultValue={[60, 80]} min={0} max={50} />)

    expect(getByLabelText('Price minimum')).toHaveValue('50')
    expect(getByLabelText('Price maximum')).toHaveValue('50')
    const fill = container.querySelector('[data-slot="slider-range"]') as HTMLElement
    expect(fill.style.left).toBe('100%')
    expect(fill.style.width).toBe('0%')
  })

  it('does not report a blocked move that leaves the pair unchanged', () => {
    const onValueChange = vi.fn()
    const { getByLabelText } = render(
      <Slider aria-label="Price" defaultValue={[40, 40]} min={0} max={100} onValueChange={onValueChange} />,
    )

    fireEvent.change(getByLabelText('Price minimum'), { target: { value: '52' } })
    fireEvent.change(getByLabelText('Price minimum'), { target: { value: '60' } })

    expect(onValueChange).not.toHaveBeenCalled()
    expect(getByLabelText('Price minimum')).toHaveValue('40')
    expect(getByLabelText('Price maximum')).toHaveValue('40')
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
