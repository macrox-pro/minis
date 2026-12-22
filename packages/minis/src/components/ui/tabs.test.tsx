import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Tabs, tabsVariants } from './tabs'

const items = [
  { value: 'overview', label: 'Overview', content: 'Overview panel' },
  { value: 'activity', label: 'Activity', content: 'Activity panel' },
]

describe('Tabs', () => {
  it('moves selection and focus with arrow keys', () => {
    const onValueChange = vi.fn()
    const { container, getByRole, getByText, getAllByRole } = render(
      <Tabs items={items} defaultValue="overview" onValueChange={onValueChange} />,
    )
    const list = container.querySelector('[data-slot="tabs-list"]') as HTMLElement
    const tabs = getAllByRole('tab')

    expect(getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
    expect(getByText('Overview panel')).toBeInTheDocument()

    fireEvent.keyDown(list, { key: 'ArrowRight' })

    expect(onValueChange).toHaveBeenCalledWith('activity')
    expect(getByRole('tab', { name: 'Activity' })).toHaveAttribute('aria-selected', 'true')
    expect(tabs[1]).toHaveFocus()

    fireEvent.keyDown(list, { key: 'Home' })

    expect(getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
    expect(tabs[0]).toHaveFocus()
  })

  it('renders div with data-slot tabs, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Tabs ref={ref} id="x" className="text-muted-foreground">
        Tabs
      </Tabs>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'tabs')
    expect(el).toHaveTextContent('Tabs')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(tabsVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('selects a tab and shows its panel', () => {
    const onValueChange = vi.fn()
    const { getByRole, getByText } = render(
      <Tabs items={items} defaultValue="overview" onValueChange={onValueChange} />,
    )
    expect(getByText('Overview panel')).toBeInTheDocument()
    fireEvent.click(getByRole('tab', { name: 'Activity' }))
    expect(getByRole('tab', { name: 'Activity' })).toHaveAttribute('aria-selected', 'true')
    expect(getByText('Activity panel')).toBeInTheDocument()
    expect(onValueChange).toHaveBeenCalledWith('activity')
  })

  it('renders an item icon', () => {
    const { getByRole } = render(
      <Tabs
        defaultValue="overview"
        items={[{ value: 'overview', label: 'Overview', icon: 'Icon', content: 'Overview panel' }]}
      />,
    )
    expect(getByRole('tab', { name: /Overview/ }).querySelector('[data-slot="tabs-icon"]')).toHaveTextContent('Icon')
  })
})
