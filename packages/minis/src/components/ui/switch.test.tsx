import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Switch, switchVariants } from './switch'

/*
 * Travel = track width - thumb size - 2 * px-0.5 track padding (the space-1
 * step) - 2 * 1px border, derived from the same tokens and utilities the track
 * and thumb consume, so the thumb keeps the same inset on both edges.
 */
const TRAVEL = {
  sm: '[--minis-switch-travel:calc(var(--minis-size-control-md)_-_var(--minis-size-icon-md)_-_var(--minis-space-1)_-_2px)]',
  md: '[--minis-switch-travel:calc(var(--minis-size-control-lg)_-_var(--minis-size-icon-lg)_-_var(--minis-space-1)_-_2px)]',
  lg: '[--minis-switch-travel:calc(var(--minis-size-control-lg)_+_var(--minis-size-icon-md)_-_var(--minis-size-control-sm)_-_var(--minis-space-1)_-_2px)]',
} as const

describe('Switch', () => {
  it('renders a native checkbox with role switch and the track span', () => {
    const { container, getByText } = render(<Switch className="text-muted-foreground">On</Switch>)
    const input = container.querySelector('[data-slot="switch"]') as HTMLInputElement
    const control = container.querySelector('[data-slot="switch-control"]') as HTMLElement

    expect(input.tagName).toBe('INPUT')
    expect(input).toHaveAttribute('type', 'checkbox')
    expect(input).toHaveAttribute('role', 'switch')
    expect(input.className).toBe('peer sr-only')
    expect(control).toHaveAttribute('aria-hidden', 'true')
    expect(control.className).toBe(switchVariants({ checked: false, className: 'text-muted-foreground' }))
    expect(control.querySelector('[data-slot="switch-thumb"]')).not.toBeNull()
    expect(getByText('On').className).toContain('sr-only')
    expect(getByText('On')).toHaveAttribute('data-slot', 'switch-label')
  })

  it('puts ref and id on the input', () => {
    const ref = createRef<HTMLInputElement>()
    const { container } = render(<Switch ref={ref} id="alerts" name="alerts" />)
    const input = container.querySelector('[data-slot="switch"]') as HTMLInputElement

    expect(input).toHaveAttribute('id', 'alerts')
    expect(input).toHaveAttribute('name', 'alerts')
    expect(ref.current).toBe(input)
  })

  it('size defaults to md and each size applies its class on the track', () => {
    const { container: def } = render(<Switch />)
    const defControl = def.querySelector('[data-slot="switch-control"]') as HTMLElement
    expect(defControl.className).toBe(switchVariants({ size: 'md', checked: false }))

    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(<Switch size={size} />)
      const control = container.querySelector('[data-slot="switch-control"]') as HTMLElement
      expect(control.className).toBe(switchVariants({ size, checked: false }))
    }
  })

  it('uses a track wider than its height', () => {
    const { container } = render(<Switch />)
    const control = container.querySelector('[data-slot="switch-control"]') as HTMLElement

    expect(control.className).toContain('h-control-sm')
    expect(control.className).toContain('w-control-lg')
    expect(control.className).not.toContain('h-control-md')
    expect(control.querySelector('[data-slot="text"]')).toBeNull()
  })

  it('click fires onCheckedChange and onChange', () => {
    const onCheckedChange = vi.fn()
    const onChange = vi.fn()
    const { container } = render(
      <Switch defaultChecked={false} onCheckedChange={onCheckedChange} onChange={onChange} />,
    )
    const input = container.querySelector('[data-slot="switch"]') as HTMLInputElement

    fireEvent.click(input)

    expect(input.checked).toBe(true)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('stays controlled when checked is provided', () => {
    const onCheckedChange = vi.fn()
    const { container, rerender } = render(<Switch checked={false} onCheckedChange={onCheckedChange} />)
    const input = container.querySelector('[data-slot="switch"]') as HTMLInputElement

    fireEvent.click(input)

    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(input.checked).toBe(false)

    rerender(<Switch checked onCheckedChange={onCheckedChange} />)
    expect(input.checked).toBe(true)
  })

  it('moves the thumb by transform travel instead of a justify-content jump', () => {
    const { container } = render(<Switch checked />)
    const control = container.querySelector('[data-slot="switch-control"]') as HTMLElement
    const thumb = container.querySelector('[data-slot="switch-thumb"]') as HTMLElement

    expect(control.className).not.toContain('justify-end')
    expect(control.className).not.toContain('justify-start')
    expect(control.className).toContain('transition-colors')
    expect(thumb.className).toContain('minis-motion-switch-thumb')
  })

  it('derives the thumb travel from tokens for every size and reports data-state', () => {
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(<Switch size={size} />)
      const control = container.querySelector('[data-slot="switch-control"]') as HTMLElement
      const thumb = container.querySelector('[data-slot="switch-thumb"]') as HTMLElement
      const input = container.querySelector('[data-slot="switch"]') as HTMLInputElement

      expect(thumb.className).toContain(TRAVEL[size])
      expect(control).toHaveAttribute('data-state', 'unchecked')

      fireEvent.click(input)
      expect(control).toHaveAttribute('data-state', 'checked')
    }
  })
})
