import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Switch } from './switch'

describe('Switch', () => {
  it('renders an accessible native checkbox switch whose state icons stay decorative and out of the form', () => {
    const ref = createRef<HTMLInputElement>()
    const { container, getByRole, getByTestId } = render(
      <form>
        <Switch
          ref={ref}
          id="notifications"
          name="notifications"
          defaultChecked
          checkedIcon={
            <button type="button" data-testid="nested">
              Icon text
            </button>
          }
          uncheckedIcon={<svg />}
        >
          Notifications
        </Switch>
      </form>,
    )
    const input = getByRole('switch', { name: 'Notifications' })
    const form = container.querySelector('form') as HTMLFormElement
    const control = container.querySelector('[data-slot="switch-control"]') as HTMLElement
    const icons = [...container.querySelectorAll<HTMLElement>('[data-slot="switch-icon"]')]
    const checked = container.querySelector<HTMLElement>('[data-slot="switch-icon"][data-state="checked"]')!
    const unchecked = container.querySelector<HTMLElement>('[data-slot="switch-icon"][data-state="unchecked"]')!

    expect(input).toBe(ref.current)
    expect(input).toHaveAttribute('type', 'checkbox')
    expect(input).toHaveAttribute('id', 'notifications')
    expect(input).toHaveAttribute('name', 'notifications')
    expect(input).toBeChecked()
    expect(new FormData(form).get('notifications')).toBe('on')
    expect(control).toHaveAttribute('aria-hidden', 'true')
    expect(control).toHaveAttribute('data-state', 'checked')
    expect(icons).toHaveLength(2)
    for (const icon of icons) {
      expect(icon).toHaveAttribute('aria-hidden', 'true')
      expect(icon).toHaveAttribute('inert')
    }
    expect(getByTestId('nested')).toBeInTheDocument()
    expect(checked).toHaveAttribute('data-active', 'true')
    expect(unchecked).toHaveAttribute('data-active', 'false')

    fireEvent.click(input)
    expect(input).not.toBeChecked()
    expect(control).toHaveAttribute('data-state', 'unchecked')
    expect(checked).toHaveAttribute('data-active', 'false')
    expect(unchecked).toHaveAttribute('data-active', 'true')
  })

  it('fires onCheckedChange and native onChange together', () => {
    const onCheckedChange = vi.fn()
    const onChange = vi.fn()
    const { getByRole } = render(
      <Switch defaultChecked={false} onCheckedChange={onCheckedChange} onChange={onChange} />,
    )
    const input = getByRole('switch')

    fireEvent.click(input)

    expect(input).toBeChecked()
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('stays controlled and syncs state icons with the owner value', () => {
    const onCheckedChange = vi.fn()
    const view = render(
      <Switch
        checked={false}
        onCheckedChange={onCheckedChange}
        checkedIcon={<span>on</span>}
        uncheckedIcon={<span>off</span>}
      />,
    )
    const input = view.getByRole('switch')
    const checkedIcon = view.container.querySelector('[data-slot="switch-icon"][data-state="checked"]')!
    const uncheckedIcon = view.container.querySelector('[data-slot="switch-icon"][data-state="unchecked"]')!

    fireEvent.click(input)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(input).not.toBeChecked()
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
    expect(input).toBeChecked()
    expect(checkedIcon).toHaveAttribute('data-active', 'true')
    expect(uncheckedIcon).toHaveAttribute('data-active', 'false')
  })

  it('renders only the provided icon and toggles its active state', () => {
    const view = render(<Switch checkedIcon={<span>on</span>} />)
    expect(view.container.querySelectorAll('[data-slot="switch-icon"]')).toHaveLength(1)
    const icon = view.container.querySelector('[data-slot="switch-icon"]')!
    expect(icon).toHaveAttribute('data-state', 'checked')
    expect(icon).toHaveAttribute('data-active', 'false')
    fireEvent.click(view.getByRole('switch'))
    expect(icon).toHaveAttribute('data-active', 'true')
    view.unmount()

    const checkedView = render(<Switch defaultChecked uncheckedIcon={<span>off</span>} />)
    const only = checkedView.container.querySelector('[data-slot="switch-icon"]')!
    expect(only).toHaveAttribute('data-state', 'unchecked')
    expect(only).toHaveAttribute('data-active', 'false')
    fireEvent.click(checkedView.getByRole('switch'))
    expect(only).toHaveAttribute('data-active', 'true')
  })
})
