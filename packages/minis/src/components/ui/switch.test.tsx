import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Switch, switchVariants } from './switch'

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
})
