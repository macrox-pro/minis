import { act, fireEvent, render } from '@testing-library/react'
import type { KeyboardEvent } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Tabbar } from './tabbar'

const items = [
  { value: 'home', label: 'Home', icon: <span>H</span> },
  { value: 'inbox', label: 'Inbox', icon: <span>I</span> },
  { value: 'profile', label: 'Profile', icon: <span>P</span> },
]

describe('Tabbar', () => {
  it('renders a decorative indicator behind the selected icon and slides it on selection', () => {
    const view = render(<Tabbar items={items} defaultValue="home" />)
    const nav = view.container.querySelector('[data-slot="tabbar"]') as HTMLElement
    const indicator = view.container.querySelector('[data-slot="tabbar-indicator"]') as HTMLElement
    expect(indicator).not.toBeNull()
    expect(indicator).toHaveAttribute('aria-hidden', 'true')
    expect(nav.firstElementChild).toBe(indicator)

    nav.getBoundingClientRect = () => new DOMRect(0, 0, 300, 60)
    const homeIcon = view.container.querySelectorAll('[data-slot="tabbar-icon"]')[0] as HTMLElement
    const inboxIcon = view.container.querySelectorAll('[data-slot="tabbar-icon"]')[1] as HTMLElement
    homeIcon.getBoundingClientRect = () => new DOMRect(20, 8, 24, 24)
    inboxIcon.getBoundingClientRect = () => new DOMRect(80, 8, 24, 24)
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(indicator.style.transform).toContain('20px')
    expect(indicator.style.width).toBe('24px')

    fireEvent.click(view.getByRole('button', { name: /Inbox/ }))
    expect(indicator.style.transform).toContain('80px')

    const rtl = render(<Tabbar dir="rtl" items={items} defaultValue="home" value="inbox" />)
    const rtlNav = rtl.container.querySelector('[data-slot="tabbar"]') as HTMLElement
    const rtlIcon = rtl.container.querySelectorAll('[data-slot="tabbar-icon"]')[1] as HTMLElement
    rtlNav.getBoundingClientRect = () => new DOMRect(0, 0, 300, 60)
    rtlIcon.getBoundingClientRect = () => new DOMRect(256, 8, 24, 24)
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect((rtl.container.querySelector('[data-slot="tabbar-indicator"]') as HTMLElement).style.transform).toBe(
      'translate3d(-20px, 8px, 0px)',
    )
  })

  it('selects an item and reports the value', () => {
    const onValueChange = vi.fn()
    const { getByRole } = render(<Tabbar items={items} defaultValue="home" onValueChange={onValueChange} />)
    expect(getByRole('button', { name: /Home/ })).toHaveAttribute('aria-current', 'page')
    fireEvent.click(getByRole('button', { name: /Inbox/ }))
    expect(getByRole('button', { name: /Inbox/ })).toHaveAttribute('aria-current', 'page')
    expect(getByRole('button', { name: /Home/ })).not.toHaveAttribute('aria-current')
    expect(onValueChange).toHaveBeenCalledWith('inbox')
  })

  it('moves selection with arrow keys', () => {
    const { getByRole } = render(<Tabbar items={items} defaultValue="home" />)
    fireEvent.keyDown(getByRole('navigation'), { key: 'ArrowRight' })
    expect(getByRole('button', { name: /Inbox/ })).toHaveAttribute('aria-current', 'page')
    fireEvent.keyDown(getByRole('navigation'), { key: 'End' })
    expect(getByRole('button', { name: /Profile/ })).toHaveAttribute('aria-current', 'page')
  })

  it('keeps hidden labels accessible and renders the placeholder only for missing icons when labels are hidden', () => {
    const hidden = render(
      <Tabbar
        items={[
          { value: 'home', label: 'Home' },
          { value: 'inbox', label: 'Inbox', icon: <span>I</span> },
        ]}
        defaultValue="home"
        showLabels={false}
      />,
    )
    const labels = [...hidden.container.querySelectorAll('[data-slot="tabbar-label"]')] as HTMLElement[]
    expect(labels).toHaveLength(2)
    expect(labels.map((label) => label.textContent)).toEqual(['Home', 'Inbox'])
    const home = hidden.getByRole('button', { name: 'Home' })
    expect(home).toHaveAttribute('aria-current', 'page')
    expect(home.querySelector('[data-slot="tabbar-icon"] span[aria-hidden="true"]')).not.toBeNull()
    const inbox = hidden.getByRole('button', { name: /Inbox/ })
    expect(inbox.querySelector('[data-slot="tabbar-icon"] span[aria-hidden="true"]')).toBeNull()
    hidden.unmount()

    const shown = render(<Tabbar items={[{ value: 'home', label: 'Home' }]} defaultValue="home" />)
    expect(shown.container.querySelector('[data-slot="tabbar-icon"]')).toBeNull()
  })

  it('selects the first enabled item by default and keeps the owner value', () => {
    const disabledFirst = [
      { value: 'home', label: 'Home', disabled: true },
      { value: 'inbox', label: 'Inbox' },
      { value: 'profile', label: 'Profile' },
    ]
    const onValueChange = vi.fn()
    const uncontrolled = render(<Tabbar items={disabledFirst} onValueChange={onValueChange} />)
    const entries = uncontrolled.getAllByRole('button')

    expect(entries[0]).not.toHaveAttribute('aria-current')
    expect(entries[1]).toHaveAttribute('aria-current', 'page')
    expect(onValueChange).not.toHaveBeenCalled()
    uncontrolled.unmount()

    const controlled = render(<Tabbar items={disabledFirst} value="home" />)
    const controlledEntries = controlled.getAllByRole('button')

    expect(controlledEntries[0]).toHaveAttribute('aria-current', 'page')
    expect(controlledEntries[1]).not.toHaveAttribute('aria-current')
  })

  it('does not move the selection when the caller prevents the arrow key', () => {
    const onValueChange = vi.fn()
    const onKeyDown = (event: KeyboardEvent<HTMLElement>) => event.preventDefault()
    const { getByRole } = render(
      <Tabbar items={items} defaultValue="home" onKeyDown={onKeyDown} onValueChange={onValueChange} />,
    )

    fireEvent.keyDown(getByRole('navigation'), { key: 'ArrowRight' })

    expect(onValueChange).not.toHaveBeenCalled()
    expect(getByRole('button', { name: /Home/ })).toHaveAttribute('aria-current', 'page')
  })

  it('moves from the focused button when selection is elsewhere', () => {
    const { getAllByRole } = render(<Tabbar items={items} />)
    const buttons = getAllByRole('button')
    buttons[1]!.focus()
    fireEvent.keyDown(buttons[1]!, { key: 'ArrowRight' })
    expect(buttons[2]).toHaveFocus()
    expect(buttons[2]).toHaveAttribute('aria-current', 'page')
  })

  it('applies opt-in press animation to the inner content only and gates it on motion preference', () => {
    const { container, rerender } = render(<Tabbar items={items} defaultValue="home" />)
    const item = container.querySelector('[data-slot="tabbar-item"]') as HTMLElement
    const content = container.querySelector('[data-slot="tabbar-content"]') as HTMLElement
    const indicator = container.querySelector('[data-slot="tabbar-indicator"]') as HTMLElement
    expect(content).not.toBeNull()
    expect(content.querySelector('[data-slot="tabbar-icon"]')).not.toBeNull()
    expect(content.querySelector('[data-slot="tabbar-label"]')).toHaveTextContent('Home')
    expect(content).not.toHaveClass('motion-safe:group-active:scale-[0.94]')
    expect(indicator).not.toHaveClass('motion-safe:group-active:scale-[0.94]')
    expect(item).toHaveAttribute('aria-current', 'page')

    rerender(<Tabbar items={items} defaultValue="home" pressAnimation="scale-down" />)
    const downContent = container.querySelector('[data-slot="tabbar-content"]') as HTMLElement
    expect(downContent).toHaveClass('motion-safe:group-active:scale-[0.94]')
    expect(item).not.toHaveClass('motion-safe:group-active:scale-[0.94]')
    expect(indicator).not.toHaveClass('motion-safe:group-active:scale-[0.94]')
    expect(item).toHaveAttribute('aria-current', 'page')

    rerender(<Tabbar items={items} defaultValue="home" pressAnimation="scale-up" animation={false} />)
    const upContent = container.querySelector('[data-slot="tabbar-content"]') as HTMLElement
    expect(upContent).toHaveClass('motion-safe:group-active:scale-[1.06]')
    expect(upContent).not.toHaveClass('motion-safe:group-active:scale-[0.94]')
    expect(indicator).not.toHaveClass('motion-safe:group-active:scale-[1.06]')
    expect(item).toHaveAttribute('aria-current', 'page')
  })
})
