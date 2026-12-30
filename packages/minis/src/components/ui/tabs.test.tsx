import { act, fireEvent, render, waitFor } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Tabs, tabsVariants } from './tabs'

const items = [
  { value: 'overview', label: 'Overview', content: 'Overview panel' },
  { value: 'activity', label: 'Activity', content: 'Activity panel' },
]

const disabledFirst = [
  { value: 'a', label: 'A', disabled: true },
  { value: 'b', label: 'B', content: 'B panel' },
  { value: 'c', label: 'C', content: 'C panel' },
]

describe('Tabs', () => {
  it('names the tablist and makes the panel reachable by keyboard', () => {
    const { getByRole } = render(<Tabs aria-label="Account" items={items} />)
    expect(getByRole('tablist', { name: 'Account' })).toBeInTheDocument()
    expect(getByRole('tabpanel')).toHaveAttribute('tabindex', '0')
  })

  it('avoids an empty tab stop when content is rendered externally', () => {
    const { getByRole } = render(<Tabs items={[{ value: 'a', label: 'Inbox' }]} />)
    expect(getByRole('tab')).toHaveAttribute('aria-controls', getByRole('tabpanel').id)
    expect(getByRole('tabpanel')).not.toHaveAttribute('tabindex')
  })

  it('contains wide rows in the tablist and keeps the focus ring inside each tab', () => {
    const { getByRole, getAllByRole } = render(<Tabs items={items} />)
    expect(getByRole('tablist')).toHaveClass('overflow-x-auto')
    for (const tab of getAllByRole('tab')) expect(tab).toHaveClass('focus-visible:inset-ring-2')
  })

  it('moves selection and focus with arrow keys', () => {
    const onValueChange = vi.fn()
    const { container, getByRole, getByText, getAllByRole } = render(
      <Tabs items={items} defaultValue="overview" onValueChange={onValueChange} />,
    )
    const list = container.querySelector('[data-slot="tabs-list"]') as HTMLElement
    const tabs = getAllByRole('tab')
    const next = getByRole('tab', { name: 'Activity' })
    list.getBoundingClientRect = () => new DOMRect(0, 0, 100, 30)
    next.getBoundingClientRect = () => new DOMRect(80, 0, 60, 30)

    expect(getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
    expect(getByText('Overview panel')).toBeInTheDocument()

    fireEvent.keyDown(list, { key: 'ArrowRight' })

    expect(onValueChange).toHaveBeenCalledWith('activity')
    expect(getByRole('tab', { name: 'Activity' })).toHaveAttribute('aria-selected', 'true')
    expect(next).toHaveFocus()
    expect(list.scrollLeft).toBe(40)

    fireEvent.keyDown(list, { key: 'Home' })

    expect(getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
    expect(tabs[0]).toHaveFocus()
  })

  it('renders an aria-hidden selection indicator inside the tablist and moves it to the selected tab', async () => {
    const { container, getByRole, getAllByRole } = render(<Tabs items={items} defaultValue="overview" />)
    const list = container.querySelector('[data-slot="tabs-list"]') as HTMLElement
    const indicator = list.querySelector('[data-slot="tabs-indicator"]') as HTMLElement
    expect(indicator).not.toBeNull()
    expect(indicator).toHaveAttribute('aria-hidden', 'true')
    expect(indicator.className).toContain('pointer-events-none')
    expect(indicator.className).toContain('minis-motion-indicator')
    expect(indicator.parentElement).toBe(list)
    expect(getAllByRole('tab')[0]).not.toHaveClass('border-primary')

    list.getBoundingClientRect = () => new DOMRect(0, 0, 300, 40)
    const tabs = getAllByRole('tab')
    tabs[0]!.getBoundingClientRect = () => new DOMRect(0, 0, 100, 40)
    tabs[1]!.getBoundingClientRect = () => new DOMRect(100, 0, 120, 40)
    fireEvent.click(getByRole('tab', { name: 'Activity' }))
    expect(getByRole('tab', { name: 'Activity' })).toHaveAttribute('aria-selected', 'true')
    expect(indicator.style.width).toBe('120px')
    expect(indicator.style.transform).toContain('100px')
    expect(indicator.style.transform).toContain('38px')
    expect(indicator.style.visibility).toBe('visible')

    await waitFor(() => expect(indicator).toHaveAttribute('data-ready', 'true'))
    expect(indicator.style.getPropertyValue('--minis-indicator-duration')).toBe('220ms')
  })

  it('makes the indicator instant with animation={false} and places it from the right edge in RTL', async () => {
    const view = render(<Tabs items={items} defaultValue="activity" animation={false} aria-label="Account" />)
    const list = view.container.querySelector('[data-slot="tabs-list"]') as HTMLElement
    const indicator = list.querySelector('[data-slot="tabs-indicator"]') as HTMLElement
    await waitFor(() => expect(indicator).toHaveAttribute('data-ready', 'true'))
    expect(indicator.style.getPropertyValue('--minis-indicator-duration')).toBe('0ms')
    view.unmount()

    const rtl = render(
      <div dir="rtl">
        <Tabs items={items} defaultValue="activity" />
      </div>,
    )
    const rtlList = rtl.container.querySelector('[data-slot="tabs-list"]') as HTMLElement
    const rtlIndicator = rtlList.querySelector('[data-slot="tabs-indicator"]') as HTMLElement
    rtlList.getBoundingClientRect = () => new DOMRect(0, 0, 300, 40)
    const activity = rtl.getByRole('tab', { name: 'Activity' })
    activity.getBoundingClientRect = () => new DOMRect(150, 0, 120, 40)
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(rtlIndicator.style.width).toBe('120px')
    expect(rtlIndicator.style.transform).toContain('-30px')
  })

  it('reveals a focused tab with direction-aware scroll math in LTR and RTL', () => {
    const ltr = render(<Tabs items={items} defaultValue="overview" />)
    const ltrList = ltr.container.querySelector('[data-slot="tabs-list"]') as HTMLElement
    const activity = ltr.getByRole('tab', { name: 'Activity' })
    ltrList.getBoundingClientRect = () => new DOMRect(0, 0, 100, 30)
    activity.getBoundingClientRect = () => new DOMRect(80, 0, 60, 30)
    activity.focus()
    expect(ltrList.scrollLeft).toBe(40)
    ltr.unmount()

    const rtl = render(
      <div dir="rtl">
        <Tabs items={items} defaultValue="overview" />
      </div>,
    )
    const rtlList = rtl.container.querySelector('[data-slot="tabs-list"]') as HTMLElement
    const rtlActivity = rtl.getByRole('tab', { name: 'Activity' })
    rtlList.getBoundingClientRect = () => new DOMRect(0, 0, 100, 30)
    rtlActivity.getBoundingClientRect = () => new DOMRect(-40, 0, 60, 30)
    rtlActivity.focus()
    expect(rtlList.scrollLeft).toBe(-40)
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

  it('selects the first enabled tab by default and keeps it as the tab stop', () => {
    const onValueChange = vi.fn()
    const { getAllByRole, getByText } = render(<Tabs items={disabledFirst} onValueChange={onValueChange} />)
    const tabs = getAllByRole('tab')

    expect(tabs[0]).toHaveAttribute('aria-selected', 'false')
    expect(tabs[1]).toHaveAttribute('aria-selected', 'true')
    expect(getByText('B panel')).toBeInTheDocument()
    expect(tabs[0]).toHaveAttribute('tabindex', '-1')
    expect(tabs[1]).toHaveAttribute('tabindex', '0')
    expect(tabs[2]).toHaveAttribute('tabindex', '-1')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('keeps the owner value on a disabled tab and stays keyboard reachable', () => {
    const onValueChange = vi.fn()
    const { container, getAllByRole, rerender } = render(
      <Tabs items={disabledFirst} value="a" onValueChange={onValueChange} />,
    )
    const tabs = getAllByRole('tab')

    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
    expect(tabs[1]).toHaveAttribute('tabindex', '0')

    fireEvent.keyDown(container.querySelector('[data-slot="tabs-list"]') as HTMLElement, { key: 'ArrowRight' })

    expect(onValueChange).toHaveBeenCalledWith('c')
    expect(tabs[2]).toHaveFocus()

    rerender(<Tabs items={disabledFirst} value="c" onValueChange={onValueChange} />)
    expect(getAllByRole('tab')[2]).toHaveAttribute('aria-selected', 'true')
  })

  it('shows the first enabled tab when the selected item is removed', () => {
    const onValueChange = vi.fn()
    const two = [
      { value: 'a', label: 'A', content: 'A panel' },
      { value: 'b', label: 'B', content: 'B panel' },
    ]
    const { getByText, rerender } = render(<Tabs items={two} defaultValue="b" onValueChange={onValueChange} />)
    expect(getByText('B panel')).toBeInTheDocument()

    rerender(<Tabs items={[{ value: 'a', label: 'A', content: 'A panel' }]} onValueChange={onValueChange} />)

    expect(getByText('A panel')).toBeInTheDocument()
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('keeps an empty string distinct from no selection when items arrive', () => {
    const onValueChange = vi.fn()
    const empty = { value: '', label: 'Empty' }
    const { getByRole, rerender } = render(
      <Tabs items={[{ ...empty, disabled: true }]} onValueChange={onValueChange} />,
    )
    expect(getByRole('tab')).toHaveAttribute('aria-selected', 'false')
    expect(getByRole('tab')).toHaveAttribute('tabindex', '-1')

    rerender(<Tabs items={[...items, empty]} onValueChange={onValueChange} />)
    expect(getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.click(getByRole('tab', { name: 'Empty' }))
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('')
  })

  it('links only the mounted panel and accepts values with whitespace', () => {
    const { getByRole } = render(<Tabs items={[{ value: 'my tab', label: 'Mine' }, ...items]} />)
    const first = getByRole('tab', { name: 'Mine' })
    const second = getByRole('tab', { name: 'Overview' })
    const panel = getByRole('tabpanel', { name: 'Mine' })
    expect(first).toHaveAttribute('aria-controls', panel.id)
    expect(second).not.toHaveAttribute('aria-controls')
    fireEvent.click(second)
    expect(first).not.toHaveAttribute('aria-controls')
    expect(second).toHaveAttribute('aria-controls', getByRole('tabpanel', { name: 'Overview' }).id)
  })
  it('respects cancelled arrows, omits empty stops and skips a repeated fallback selection', () => {
    const change = vi.fn()
    const { getByRole, rerender } = render(
      <Tabs items={items} onValueChange={change} defaultValue="activity" onKeyDown={(e) => e.preventDefault()} />,
    )
    expect(getByRole('tablist')).toHaveAccessibleName('Tabs')
    fireEvent.keyDown(getByRole('tab', { selected: true }), { key: 'ArrowLeft' })
    rerender(<Tabs items={[{ value: 'overview', label: 'Overview', content: false }]} onValueChange={change} />)
    fireEvent.click(getByRole('tab'))
    expect(change).not.toHaveBeenCalled()
    expect(getByRole('tabpanel')).not.toHaveAttribute('tabindex')
    rerender(<Tabs items={[{ value: 'overview', label: 'Overview', content: 0 }]} />)
    expect(getByRole('tabpanel')).toHaveAttribute('tabindex', '0')
  })
})
