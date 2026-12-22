import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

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

    expect(nav.className).toContain('shadow-(--minis-shadow-bar)')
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
})
