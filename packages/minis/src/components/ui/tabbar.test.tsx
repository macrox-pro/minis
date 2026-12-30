import { act, fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import type { KeyboardEvent } from 'react'
import { describe, expect, it, vi } from 'vitest'

import * as catalog from '@macrox-pro/minis'

import { Badge } from './badge'
import { Tabbar, tabbarVariants } from './tabbar'

const items = [
  { value: 'home', label: 'Home', icon: <span>H</span> },
  { value: 'inbox', label: 'Inbox', icon: <span>I</span>, badge: <Badge mode="prominent">2</Badge> },
  { value: 'profile', label: 'Profile', icon: <span>P</span> },
]

describe('Tabbar', () => {
  it('has the bar shadow', () => {
    const { container } = render(
      <Tabbar
        items={[
          { value: 'home', label: 'Home' },
          { value: 'settings', label: 'Settings' },
        ]}
        defaultValue="home"
      />,
    )
    const nav = container.querySelector('[data-slot="tabbar"]') as HTMLElement

    expect(nav.className).toContain('shadow-bar')
  })

  it('renders nav with data-slot tabbar, className, native props, and ref', () => {
    const ref = createRef<HTMLElement>()
    const { container } = render(
      <Tabbar ref={ref} id="x" className="text-muted-foreground">
        Tabbar
      </Tabbar>,
    )
    const el = container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('NAV')
    expect(el).toHaveAttribute('data-slot', 'tabbar')
    expect(el).toHaveTextContent('Tabbar')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(tabbarVariants().base({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('renders a decorative indicator behind the selected icon and slides it with selection and RTL', () => {
    const view = render(<Tabbar items={items} defaultValue="home" />)
    const nav = view.container.querySelector('[data-slot="tabbar"]') as HTMLElement
    const indicator = view.container.querySelector('[data-slot="tabbar-indicator"]') as HTMLElement
    expect(indicator).not.toBeNull()
    expect(indicator).toHaveAttribute('aria-hidden', 'true')
    expect(indicator.className).toContain('pointer-events-none')
    expect(indicator.className).toContain('minis-motion-indicator')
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
    expect(indicator.style.height).toBe('24px')

    fireEvent.click(view.getByRole('button', { name: /Inbox/ }))
    expect(indicator.style.transform).toContain('80px')
    view.unmount()

    const rtl = render(<Tabbar dir="rtl" items={items} defaultValue="home" value="inbox" />)
    const rtlNav = rtl.container.querySelector('[data-slot="tabbar"]') as HTMLElement
    const rtlIndicator = rtl.container.querySelector('[data-slot="tabbar-indicator"]') as HTMLElement
    rtlNav.getBoundingClientRect = () => new DOMRect(0, 0, 300, 60)
    const rtlIcon = rtl.container.querySelectorAll('[data-slot="tabbar-icon"]')[1] as HTMLElement
    rtlIcon.getBoundingClientRect = () => new DOMRect(256, 8, 24, 24)
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(rtlIndicator.style.transform).toContain('-20px')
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

  it('places a badge on the icon', () => {
    const { container, getByText } = render(<Tabbar items={items} defaultValue="home" />)
    expect(container.querySelector('[data-slot="tabbar-badge"]')).toHaveTextContent('2')
    expect(getByText('2')).toBeInTheDocument()
  })

  it('shows labels by default', () => {
    const { container, getByRole } = render(<Tabbar items={items} defaultValue="home" />)
    const label = container.querySelector('[data-slot="tabbar-label"]') as HTMLElement
    expect(label.className).not.toContain('sr-only')
    expect(getByRole('button', { name: /Home/ })).toHaveTextContent('Home')
  })

  it('hides labels with sr-only and keeps the accessible name', () => {
    const { container, getByRole } = render(<Tabbar items={items} defaultValue="home" showLabels={false} />)
    const labels = [...container.querySelectorAll('[data-slot="tabbar-label"]')] as HTMLElement[]
    expect(labels).toHaveLength(3)
    for (const label of labels) {
      expect(label.className).toContain('sr-only')
    }
    expect(getByRole('button', { name: /Home/ })).toHaveAttribute('aria-current', 'page')
    expect(getByRole('button', { name: /Inbox/ })).toBeInTheDocument()
    expect(container.querySelector('[data-slot="tabbar-icon"] span[aria-hidden="true"]')).toBeNull()
  })

  it('renders a faded circle when labels are hidden and an item has no icon', () => {
    const { container, getByRole } = render(
      <Tabbar
        items={[
          { value: 'home', label: 'Home' },
          { value: 'inbox', label: 'Inbox', icon: <span>I</span> },
        ]}
        defaultValue="home"
        showLabels={false}
      />,
    )
    const home = getByRole('button', { name: 'Home' })
    const circle = home.querySelector('[data-slot="tabbar-icon"] span[aria-hidden="true"]') as HTMLElement
    expect(circle).not.toBeNull()
    expect(circle.className).toContain('rounded-full')
    expect(circle.className).toContain('bg-current')
    expect(circle.className).toContain('opacity-disabled')
    expect(circle.className).toContain('size-icon-lg')
    const inbox = getByRole('button', { name: /Inbox/ })
    expect(inbox.querySelector('[data-slot="tabbar-icon"] span[aria-hidden="true"]')).toBeNull()
    expect(container.querySelectorAll('[data-slot="tabbar-label"]')).toHaveLength(2)
  })

  it('does not render the circle when labels are shown and an item has no icon', () => {
    const { container } = render(<Tabbar items={[{ value: 'home', label: 'Home' }]} defaultValue="home" />)
    expect(container.querySelector('[data-slot="tabbar-icon"]')).toBeNull()
  })

  it('does not export the placeholder circle from the package barrel', () => {
    expect('TabbarPlaceholder' in catalog).toBe(false)
  })

  it('marks the first enabled item as current by default', () => {
    const onValueChange = vi.fn()
    const { getAllByRole } = render(
      <Tabbar
        items={[
          { value: 'home', label: 'Home', disabled: true },
          { value: 'inbox', label: 'Inbox' },
          { value: 'profile', label: 'Profile' },
        ]}
        onValueChange={onValueChange}
      />,
    )
    const entries = getAllByRole('button')

    expect(entries[0]).not.toHaveAttribute('aria-current')
    expect(entries[1]).toHaveAttribute('aria-current', 'page')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('keeps the owner value as current', () => {
    const { getAllByRole } = render(
      <Tabbar
        items={[
          { value: 'home', label: 'Home', disabled: true },
          { value: 'inbox', label: 'Inbox' },
        ]}
        value="home"
      />,
    )
    const entries = getAllByRole('button')

    expect(entries[0]).toHaveAttribute('aria-current', 'page')
    expect(entries[1]).not.toHaveAttribute('aria-current')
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
})
