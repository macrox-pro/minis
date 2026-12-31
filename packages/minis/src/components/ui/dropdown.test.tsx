import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { MinisBackButtonBridge } from '../../navigation'
import { renderWithHostBack } from '../../testing/host-back'
import { Button } from './button'
import { Dropdown } from './dropdown'
import type { DropdownItem, DropdownProps } from './dropdown'

const items: readonly DropdownItem[] = [
  { id: 'edit', label: 'Edit', icon: <span>edit icon</span> },
  { id: 'archive', label: 'Archive', disabled: true },
  { id: 'duplicate', label: 'Duplicate' },
  { id: 'delete', label: 'Delete' },
]

function renderDropdown(overrides: Partial<DropdownProps> = {}) {
  return render(
    <Dropdown trigger={<button type="button">Actions</button>} items={items} onAction={vi.fn()} {...overrides} />,
  )
}

describe('Dropdown', () => {
  it('merges trigger id, ref and click handlers and exposes menu-button semantics', async () => {
    const triggerRef = createRef<HTMLButtonElement>()
    const order: string[] = []
    const firstView = render(
      <Dropdown
        trigger={
          <button id="action-menu-trigger" ref={triggerRef} type="button" onClick={() => order.push('caller')}>
            Actions
          </button>
        }
        items={items}
        onAction={() => {}}
        onOpenChange={(next) => order.push(String(next))}
      />,
    )
    const trigger = firstView.getByRole('button', { name: 'Actions' })

    expect(triggerRef.current).toBe(trigger)
    expect(trigger).toHaveAttribute('id', 'action-menu-trigger')
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).not.toHaveAttribute('aria-controls')

    fireEvent.click(trigger)
    const menu = await screen.findByRole('menu')
    expect(order).toEqual(['caller', 'true'])
    expect(menu).toHaveAttribute('aria-labelledby', 'action-menu-trigger')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger).toHaveAttribute('aria-controls', menu.id)
    expect(menu).not.toHaveAttribute('aria-modal')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(menu.querySelector('[data-slot="dropdown-item-icon"]')).toHaveAttribute('aria-hidden', 'true')
  })

  it('generates a trigger id and lets caller prevent opening', async () => {
    const onOpenChange = vi.fn()
    const { getByRole } = render(
      <Dropdown
        trigger={
          <button type="button" onClick={(event) => event.preventDefault()}>
            Cancelled actions
          </button>
        }
        items={items}
        onAction={() => {}}
        onOpenChange={onOpenChange}
      />,
    )
    const trigger = getByRole('button', { name: 'Cancelled actions' })
    expect(trigger.id).not.toBe('')

    fireEvent.click(trigger)

    expect(screen.queryByRole('menu')).toBeNull()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('runs the caller key handler first and lets it prevent keyboard opening', () => {
    const onOpenChange = vi.fn()
    const onKeyDown = vi.fn((event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === 'ArrowDown') event.preventDefault()
    })
    const { getByRole } = render(
      <Dropdown
        trigger={
          <button type="button" onKeyDown={onKeyDown}>
            Actions
          </button>
        }
        items={items}
        onAction={() => {}}
        onOpenChange={onOpenChange}
      />,
    )
    const trigger = getByRole('button', { name: 'Actions' })

    fireEvent.keyDown(trigger, { key: 'ArrowDown' })

    expect(onKeyDown).toHaveBeenCalledOnce()
    expect(screen.queryByRole('menu')).toBeNull()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('opens on ArrowDown and ArrowUp, wraps, handles boundaries and types through disabled labels', async () => {
    const { getByRole } = renderDropdown()
    const trigger = getByRole('button', { name: 'Actions' })
    const edit = () => screen.getByRole('menuitem', { name: 'Edit' })
    const archive = () => screen.getByRole('menuitem', { name: 'Archive' })
    const deleteItem = () => screen.getByRole('menuitem', { name: 'Delete' })

    trigger.focus()
    fireEvent.keyDown(trigger, { key: 'ArrowDown' })
    await screen.findByRole('menu')
    await waitFor(() => expect(edit()).toHaveFocus())

    fireEvent.keyDown(edit(), { key: 'ArrowUp' })
    await waitFor(() => expect(deleteItem()).toHaveFocus())
    fireEvent.keyDown(deleteItem(), { key: 'ArrowDown' })
    await waitFor(() => expect(edit()).toHaveFocus())
    fireEvent.keyDown(edit(), { key: 'End' })
    await waitFor(() => expect(deleteItem()).toHaveFocus())
    fireEvent.keyDown(deleteItem(), { key: 'Home' })
    await waitFor(() => expect(edit()).toHaveFocus())
    fireEvent.keyDown(edit(), { key: 'a' })
    await waitFor(() => expect(archive()).toHaveFocus())
    expect(archive()).toHaveAttribute('aria-disabled', 'true')
    expect(archive()).not.toBeDisabled()
  })

  it('keeps disabled and all-disabled commands focusable but inert', async () => {
    const onAction = vi.fn()
    const firstView = renderDropdown({ onAction })
    fireEvent.click(firstView.getByRole('button', { name: 'Actions' }))
    const archive = await screen.findByRole('menuitem', { name: 'Archive' })
    fireEvent.click(archive)
    expect(onAction).not.toHaveBeenCalled()
    expect(screen.getByRole('menu')).toBeInTheDocument()

    archive.focus()
    fireEvent.keyDown(archive, { key: 'Enter' })
    fireEvent.keyUp(archive, { key: 'Enter' })
    fireEvent.keyDown(archive, { key: ' ' })
    fireEvent.keyUp(archive, { key: ' ' })
    fireEvent.click(archive, { detail: 0 })
    expect(onAction).not.toHaveBeenCalled()
    expect(screen.getByRole('menu')).toBeInTheDocument()
    firstView.unmount()

    const allDisabled = [
      { id: 'first', label: 'First unavailable', disabled: true },
      { id: 'last', label: 'Last unavailable', disabled: true },
    ] satisfies readonly DropdownItem[]
    const second = renderDropdown({ items: allDisabled, onAction })
    fireEvent.click(second.getByRole('button', { name: 'Actions' }))
    const firstItem = await screen.findByRole('menuitem', { name: 'First unavailable' })
    await waitFor(() => expect(firstItem).toHaveFocus())
    fireEvent.keyDown(firstItem, { key: 'ArrowDown' })
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Last unavailable' })).toHaveFocus())
    expect(onAction).not.toHaveBeenCalled()
  })

  it('closes after one enabled action and restores focus unless the action moves it', async () => {
    const onAction = vi.fn()
    const firstView = render(
      <>
        <Dropdown trigger={<button type="button">Actions</button>} items={items} onAction={onAction} />
        <button type="button">Next task</button>
      </>,
    )
    const trigger = firstView.getByRole('button', { name: 'Actions' })
    fireEvent.click(trigger)
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Duplicate' }))

    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())
    expect(onAction).toHaveBeenCalledExactlyOnceWith('duplicate')

    firstView.unmount()
    let nextTask: HTMLButtonElement | null = null
    const onActionMoveFocus = vi.fn(() => nextTask?.focus())
    const rerendered = render(
      <>
        <Dropdown trigger={<button type="button">Actions</button>} items={items} onAction={onActionMoveFocus} />
        <button
          ref={(element) => {
            nextTask = element
          }}
          type="button"
        >
          Next task
        </button>
      </>,
    )
    const secondTrigger = rerendered.getByRole('button', { name: 'Actions' })
    fireEvent.click(secondTrigger)
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Duplicate' }))

    await waitFor(() => expect(screen.queryAllByRole('menu')).toHaveLength(0))
    await waitFor(() => expect(rerendered.getByRole('button', { name: 'Next task' })).toHaveFocus())
    expect(onActionMoveFocus).toHaveBeenCalledTimes(1)
  })

  it('restores focus on Escape and outside press while preserving a focusable outside destination', async () => {
    const outsideActionClick = vi.fn()
    const { getByRole } = render(
      <>
        <Dropdown trigger={<button type="button">Actions</button>} items={items} onAction={() => {}} />
        <button type="button" onClick={outsideActionClick}>
          Outside action
        </button>
      </>,
    )
    const trigger = getByRole('button', { name: 'Actions' })
    fireEvent.click(trigger)
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Edit' }), { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())

    const outsideAction = getByRole('button', { name: 'Outside action' })
    fireEvent.click(trigger)
    fireEvent.pointerDown(outsideAction)
    outsideAction.focus()
    expect(outsideAction).toHaveFocus()
    fireEvent.click(outsideAction)
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    expect(outsideAction).toHaveFocus()
    expect(outsideActionClick).toHaveBeenCalledOnce()

    fireEvent.click(trigger)
    await screen.findByRole('menu')
    fireEvent.pointerDown(document.body)
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('restores focus to the trigger when host Back closes the menu', async () => {
    const { counts, connect } = renderWithHostBack(
      <Dropdown trigger={<button type="button">Actions</button>} items={items} defaultOpen onAction={() => {}} />,
    )
    await connect()
    const trigger = screen.getByRole('button', { name: 'Actions' })
    await screen.findByRole('menu')

    fireEvent.click(screen.getByTestId('host-back'))

    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())
    expect(counts.releases).toBe(1)
  })

  it('closes on Tab and Shift+Tab without stealing the natural destination', async () => {
    const { getByRole } = render(
      <>
        <button type="button">Before menu</button>
        <Dropdown trigger={<button type="button">Actions</button>} items={items} onAction={() => {}} />
        <button type="button">After menu</button>
      </>,
    )
    const trigger = getByRole('button', { name: 'Actions' })
    const before = getByRole('button', { name: 'Before menu' })
    const after = getByRole('button', { name: 'After menu' })

    trigger.focus()
    fireEvent.keyDown(trigger, { key: 'ArrowDown' })
    await screen.findByRole('menu')
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Edit' }), { key: 'Tab' })
    after.focus()
    await waitFor(() => expect(after).toHaveFocus())
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())

    trigger.focus()
    fireEvent.keyDown(trigger, { key: 'ArrowDown' })
    await screen.findByRole('menu')
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Edit' }), { key: 'Tab', shiftKey: true })
    before.focus()
    await waitFor(() => expect(before).toHaveFocus())
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
  })

  it('does not restore focus when a controlled close is refused', async () => {
    const onOpenChange = vi.fn()
    const { getByRole } = renderDropdown({ open: true, onOpenChange })
    await screen.findByRole('menu')
    const trigger = getByRole('button', { name: 'Actions' })
    const firstItem = screen.getByRole('menuitem', { name: 'Edit' })
    await waitFor(() => expect(firstItem).toHaveFocus())

    fireEvent.keyDown(firstItem, { key: 'Escape' })

    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(firstItem).toHaveFocus()
    expect(trigger).not.toHaveFocus()
  })

  it('blocks initially unavailable triggers and controlled open requests without callbacks', () => {
    const onOpenChange = vi.fn()
    const blockedCases = [
      {
        trigger: (
          <button type="button" disabled>
            Disabled trigger
          </button>
        ),
        items,
      },
      {
        trigger: (
          <button type="button" aria-disabled="true">
            ARIA-disabled trigger
          </button>
        ),
        items,
      },
      { trigger: <Button loading>Loading trigger</Button>, items },
      { trigger: <button type="button">Dropdown disabled</button>, items, disabled: true },
      { trigger: <button type="button">No commands</button>, items: [] },
    ]

    for (const item of blockedCases) {
      const view = render(<Dropdown {...item} open onAction={() => {}} onOpenChange={onOpenChange} />)
      expect(view.queryByRole('menu')).toBeNull()
      expect(view.getByRole('button')).toHaveAttribute('aria-expanded', 'false')
      expect(view.getByRole('button')).not.toHaveAttribute('aria-controls')
      view.unmount()
    }

    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it.each(['disabled', 'empty items'] as const)(
    'keeps defaultOpen closed after initially blocked by %s until the user activates the trigger',
    async (blockedBy) => {
      const onOpenChange = vi.fn()
      let unblock: (() => void) | undefined
      function Shell() {
        const [isDisabled, setDisabled] = useState(blockedBy === 'disabled')
        const [currentItems, setItems] = useState<readonly DropdownItem[]>(blockedBy === 'empty items' ? [] : items)
        unblock = () => {
          setDisabled(false)
          setItems(items)
        }
        return (
          <Dropdown
            trigger={<button type="button">Actions</button>}
            items={currentItems}
            disabled={isDisabled}
            defaultOpen
            onOpenChange={onOpenChange}
            onAction={() => {}}
          />
        )
      }

      const { counts, connect } = renderWithHostBack(<Shell />)
      await connect()
      const trigger = screen.getByRole('button', { name: 'Actions' })
      expect(screen.queryByRole('menu')).toBeNull()
      expect(trigger).toHaveAttribute('aria-expanded', 'false')
      expect(onOpenChange).not.toHaveBeenCalled()
      expect(counts.acquisitions).toBe(0)

      act(() => unblock?.())
      expect(screen.queryByRole('menu')).toBeNull()
      expect(onOpenChange).not.toHaveBeenCalled()
      expect(counts.acquisitions).toBe(0)

      expect(counts.acquisitions).toBe(0)
      expect(onOpenChange).not.toHaveBeenCalled()

      fireEvent.click(trigger)
      await screen.findByRole('menu')
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true)
      expect(counts.acquisitions).toBe(1)
    },
  )

  it('closes once when items become empty, releases Back and reapplies controlled open on recovery', async () => {
    const onOpenChange = vi.fn()
    let replaceItems: ((next: readonly DropdownItem[]) => void) | undefined
    function Shell() {
      const [currentItems, setItems] = useState(items)
      replaceItems = setItems
      return (
        <Dropdown
          trigger={<button type="button">Actions</button>}
          items={currentItems}
          open
          onOpenChange={onOpenChange}
          onAction={() => {}}
        />
      )
    }
    const { counts, connect } = renderWithHostBack(<Shell />)
    await connect()
    await screen.findByRole('menu')
    expect(counts).toEqual({ acquisitions: 1, releases: 0 })

    act(() => replaceItems?.([]))
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
    expect(counts).toEqual({ acquisitions: 1, releases: 1 })

    act(() => replaceItems?.(items))
    await screen.findByRole('menu')
    expect(onOpenChange).toHaveBeenCalledTimes(1)
    expect(counts).toEqual({ acquisitions: 2, releases: 1 })
  })

  it('closes the latest of two open menus first and releases each Back registration once', async () => {
    const firstChange = vi.fn()
    const secondChange = vi.fn()
    const routerBack = vi.fn()
    function Shell() {
      const [firstOpen, setFirstOpen] = useState(true)
      const [secondOpen, setSecondOpen] = useState(true)
      return (
        <>
          <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/actions', back: routerBack }} />
          <Dropdown
            trigger={<button type="button">First actions</button>}
            items={items}
            open={firstOpen}
            onOpenChange={(next) => {
              firstChange(next)
              setFirstOpen(next)
            }}
            onAction={() => {}}
          />
          <Dropdown
            trigger={<button type="button">Second actions</button>}
            items={items}
            open={secondOpen}
            onOpenChange={(next) => {
              secondChange(next)
              setSecondOpen(next)
            }}
            onAction={() => {}}
          />
        </>
      )
    }
    const { counts, connect } = renderWithHostBack(<Shell />)
    await connect()
    await waitFor(() => expect(document.querySelectorAll('[data-slot="dropdown"][data-state="open"]')).toHaveLength(2))
    expect(counts.acquisitions).toBe(3)

    fireEvent.click(await screen.findByTestId('host-back'))
    await waitFor(() => expect(document.querySelectorAll('[data-slot="dropdown"][data-state="open"]')).toHaveLength(1))
    expect(secondChange).toHaveBeenCalledExactlyOnceWith(false)
    expect(firstChange).not.toHaveBeenCalled()
    expect(counts.releases).toBe(1)
    expect(routerBack).not.toHaveBeenCalled()

    fireEvent.click(screen.getByTestId('host-back'))
    await waitFor(() => expect(document.querySelectorAll('[data-slot="dropdown"][data-state="open"]')).toHaveLength(0))
    expect(firstChange).toHaveBeenCalledExactlyOnceWith(false)
    expect(counts.releases).toBe(2)
    expect(routerBack).not.toHaveBeenCalled()
  })
})
