import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useOptionPopup } from '../../hooks/use-option-popup'
import type { SelectOption } from '../../lib/select-options'
import { OptionPopup } from './internal-option-popup'

const options: SelectOption[] = Array.from({ length: 12 }, (_, index) => ({
  value: `v${index}`,
  label: `Option ${index}`,
}))

const ROW_HEIGHT = 32
const ROW_GAP = 2
const VIEW_HEIGHT = 120

let restoreScrollIntoView: (() => void) | undefined

function installOverflowLayout() {
  const originalScrollIntoView = Element.prototype.scrollIntoView
  const scrollIntoView = vi.fn()
  Element.prototype.scrollIntoView = scrollIntoView
  restoreScrollIntoView = () => {
    if (originalScrollIntoView === undefined) Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
    else Element.prototype.scrollIntoView = originalScrollIntoView
  }
  const originalRect = HTMLElement.prototype.getBoundingClientRect
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    if (this.getAttribute('data-slot') === 'test-listbox') {
      return {
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: 300,
        bottom: VIEW_HEIGHT,
        width: 300,
        height: VIEW_HEIGHT,
        toJSON: () => ({}),
      } as DOMRect
    }
    if (this.getAttribute('role') === 'option') {
      const listbox = this.closest<HTMLElement>('[data-slot="test-listbox"]')
      if (listbox) {
        const index = [...listbox.querySelectorAll('[role="option"]')].indexOf(this)
        const top = index * (ROW_HEIGHT + ROW_GAP) - listbox.scrollTop
        return {
          x: 0,
          y: top,
          top,
          left: 0,
          right: 300,
          bottom: top + ROW_HEIGHT,
          width: 300,
          height: ROW_HEIGHT,
          toJSON: () => ({}),
        } as DOMRect
      }
    }
    return originalRect.call(this)
  })
  return scrollIntoView
}

function PopupHarness({
  query,
  selected = [],
  searchable = false,
}: {
  query: string
  selected?: string[]
  searchable?: boolean
}) {
  const onSelect = vi.fn()
  const state = useOptionPopup({
    listboxId: 'test-listbox',
    options,
    selected,
    query,
    open: true,
    searchable,
    onSelect,
  })
  return (
    <OptionPopup
      slot="test"
      listboxId="test-listbox"
      options={state.visibleOptions}
      selected={selected}
      searchable={searchable}
      query={query}
      activeId={state.activeId}
      createActive={state.createActive}
      onQueryChange={() => undefined}
      onActiveOptionChange={state.setActiveOption}
      onCreateActive={state.setCreateActive}
      onKeyDown={state.onKeyDown}
      open
      onSelect={onSelect}
    />
  )
}

function activeOption(listbox: HTMLElement): HTMLElement | null {
  const search = document.querySelector<HTMLElement>('[data-slot="test-search"]')
  const id = search?.getAttribute('aria-activedescendant') ?? listbox.getAttribute('aria-activedescendant')
  return id ? document.getElementById(id) : null
}

function expectActiveVisible(listbox: HTMLElement) {
  const active = activeOption(listbox)
  expect(active).not.toBeNull()
  const box = listbox.getBoundingClientRect()
  const row = active!.getBoundingClientRect()
  expect(row.top).toBeGreaterThanOrEqual(box.top)
  expect(row.bottom).toBeLessThanOrEqual(box.bottom)
}

afterEach(() => {
  restoreScrollIntoView?.()
  restoreScrollIntoView = undefined
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('OptionPopup active option scrolling', () => {
  it('scrolls the active option into view inside the bounded listbox for Arrow/Home/End without page scrolling', () => {
    const scrollIntoView = installOverflowLayout()
    render(<PopupHarness query="" />)
    const listbox = screen.getByRole('listbox')
    expect(listbox.scrollTop).toBe(0)
    expect(activeOption(listbox)).toHaveTextContent('Option 0')

    for (let step = 0; step < 5; step += 1) fireEvent.keyDown(listbox, { key: 'ArrowDown' })
    expect(activeOption(listbox)).toHaveTextContent('Option 5')
    expect(listbox.scrollTop).toBeGreaterThan(0)
    expectActiveVisible(listbox)

    fireEvent.keyDown(listbox, { key: 'Home' })
    expect(activeOption(listbox)).toHaveTextContent('Option 0')
    expect(listbox.scrollTop).toBe(0)
    expectActiveVisible(listbox)

    fireEvent.keyDown(listbox, { key: 'End' })
    expect(activeOption(listbox)).toHaveTextContent('Option 11')
    expect(listbox.scrollTop).toBeGreaterThan(0)
    expectActiveVisible(listbox)

    fireEvent.keyDown(listbox, { key: 'ArrowUp' })
    expect(activeOption(listbox)).toHaveTextContent('Option 10')
    expectActiveVisible(listbox)

    expect(scrollIntoView).not.toHaveBeenCalled()
    expect(window.scrollY).toBe(0)
  })

  it('reveals the initial selected option, scrolls back on search filtering and leaves empty lists untouched', async () => {
    const scrollIntoView = installOverflowLayout()
    const view = render(<PopupHarness query="" selected={['v9']} searchable />)
    const listbox = screen.getByRole('listbox')
    await waitFor(() => expect(listbox.scrollTop).toBeGreaterThan(0))
    expect(activeOption(listbox)).toHaveTextContent('Option 9')
    expectActiveVisible(listbox)

    view.rerender(<PopupHarness query="Option 0" selected={['v9']} searchable />)
    await waitFor(() => expect(listbox.scrollTop).toBe(0))
    expect(activeOption(listbox)).toHaveTextContent('Option 0')
    expectActiveVisible(listbox)

    listbox.scrollTop = 48
    view.rerender(<PopupHarness query="zzz" selected={['v9']} searchable />)
    expect(screen.getByText('No options')).toBeInTheDocument()
    expect(listbox.scrollTop).toBe(48)
    expect(document.querySelector('[data-slot="test-search"]')).not.toHaveAttribute('aria-activedescendant')
    expect(scrollIntoView).not.toHaveBeenCalled()
    expect(window.scrollY).toBe(0)
  })
})
