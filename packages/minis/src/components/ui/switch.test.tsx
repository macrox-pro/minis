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

  it('renders state icons inside the thumb with inert decorative wrappers and token colors', () => {
    const view = render(
      <Switch
        defaultChecked
        checkedIcon={<svg data-testid="checked-icon" />}
        uncheckedIcon={<svg data-testid="unchecked-icon" />}
      >
        Notifications
      </Switch>,
    )
    const input = view.container.querySelector('[data-slot="switch"]') as HTMLInputElement
    const thumb = view.container.querySelector('[data-slot="switch-thumb"]') as HTMLElement
    expect(thumb.className).toContain('grid')
    expect(thumb.className).toContain('place-items-center')
    expect(thumb.className).toContain('overflow-hidden')
    expect(thumb.querySelector('[data-testid="checked-icon"]')).not.toBeNull()
    expect(thumb.querySelector('[data-testid="unchecked-icon"]')).not.toBeNull()

    const icons = [...thumb.querySelectorAll<HTMLElement>('[data-slot="switch-icon"]')]
    expect(icons).toHaveLength(2)
    const checked = thumb.querySelector<HTMLElement>('[data-slot="switch-icon"][data-state="checked"]')!
    const unchecked = thumb.querySelector<HTMLElement>('[data-slot="switch-icon"][data-state="unchecked"]')!
    for (const icon of icons) {
      expect(icon).toHaveAttribute('aria-hidden', 'true')
      expect(icon).toHaveAttribute('inert')
      expect(icon.className).toContain('pointer-events-none')
      expect(icon.className).toContain('minis-motion-switch-icon')
    }
    expect(checked).toHaveAttribute('data-active', 'true')
    expect(checked.className).toContain('text-primary')
    expect(unchecked).toHaveAttribute('data-active', 'false')
    expect(unchecked.className).toContain('text-muted-foreground')

    fireEvent.click(input)
    expect(input.checked).toBe(false)
    expect(checked).toHaveAttribute('data-active', 'false')
    expect(unchecked).toHaveAttribute('data-active', 'true')
  })

  it('renders only the provided single icon and toggles its active state', () => {
    const view = render(<Switch checkedIcon={<span>on</span>} />)
    expect(view.container.querySelectorAll('[data-slot="switch-icon"]')).toHaveLength(1)
    const icon = view.container.querySelector('[data-slot="switch-icon"]')!
    expect(icon).toHaveAttribute('data-state', 'checked')
    expect(icon).toHaveAttribute('data-active', 'false')
    fireEvent.click(view.container.querySelector('[data-slot="switch"]') as HTMLInputElement)
    expect(icon).toHaveAttribute('data-active', 'true')
    view.unmount()

    const checkedView = render(<Switch defaultChecked uncheckedIcon={<span>off</span>} />)
    const only = checkedView.container.querySelector('[data-slot="switch-icon"]')!
    expect(only).toHaveAttribute('data-state', 'unchecked')
    expect(only).toHaveAttribute('data-active', 'false')
    fireEvent.click(checkedView.container.querySelector('[data-slot="switch"]') as HTMLInputElement)
    expect(only).toHaveAttribute('data-active', 'true')
  })

  it('keeps the accessible name, role and form contract free of icon content', () => {
    const ref = createRef<HTMLInputElement>()
    const view = render(
      <Switch
        ref={ref}
        id="notifications"
        name="notifications"
        checkedIcon={
          <button type="button" data-testid="nested">
            Icon text
          </button>
        }
      >
        Notifications
      </Switch>,
    )
    const input = view.getByRole('switch', { name: 'Notifications' })
    expect(input).toBe(ref.current)
    expect(input).toHaveAttribute('id', 'notifications')
    expect(input).toHaveAttribute('name', 'notifications')
    const wrapper = view.container.querySelector('[data-slot="switch-icon"]')!
    expect(wrapper).toHaveAttribute('aria-hidden', 'true')
    expect(wrapper).toHaveAttribute('inert')
    expect(wrapper.className).toContain('pointer-events-none')
    expect(wrapper.contains(view.getByTestId('nested'))).toBe(true)
  })

  it('keeps controlled icon state in sync with rerenders', () => {
    const onCheckedChange = vi.fn()
    const view = render(
      <Switch
        checked={false}
        onCheckedChange={onCheckedChange}
        checkedIcon={<span>on</span>}
        uncheckedIcon={<span>off</span>}
      />,
    )
    const checkedIcon = view.container.querySelector('[data-slot="switch-icon"][data-state="checked"]')!
    const uncheckedIcon = view.container.querySelector('[data-slot="switch-icon"][data-state="unchecked"]')!
    fireEvent.click(view.container.querySelector('[data-slot="switch"]') as HTMLInputElement)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(checkedIcon).toHaveAttribute('data-active', 'false')
    expect(uncheckedIcon).toHaveAttribute('data-active', 'true')
    view.rerender(
      <Switch
        checked
        onCheckedChange={onCheckedChange}
        checkedIcon={<span>on</span>}
        uncheckedIcon={<span>off</span>}
      />,
    )
    expect(checkedIcon).toHaveAttribute('data-active', 'true')
    expect(uncheckedIcon).toHaveAttribute('data-active', 'false')
  })

  it('sizes state icons per switch size through thumb svg classes', () => {
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(<Switch size={size} checkedIcon={<svg />} uncheckedIcon={<svg />} />)
      const thumb = container.querySelector('[data-slot="switch-thumb"]') as HTMLElement
      expect(thumb.className).toContain(`[&_svg]:size-icon-${size}`)
    }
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
