import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Button } from './button'
import { ButtonGroup } from './button-group'
import type { ButtonGroupProps } from './button-group'

describe('ButtonGroup', () => {
  it('groups native actions without adding selection state or arrow-key behavior', () => {
    const ref = createRef<HTMLDivElement>()
    const onClick = vi.fn()
    const { getByRole } = render(
      <ButtonGroup ref={ref} orientation="vertical" stretched aria-label="Actions">
        <Button value="cancel" onClick={onClick}>
          Cancel
        </Button>
        <Button value="save">Save</Button>
      </ButtonGroup>,
    )

    const group = getByRole('group', { name: 'Actions' })
    const cancel = getByRole('button', { name: 'Cancel' })
    const save = getByRole('button', { name: 'Save' })
    expect(ref.current).toBe(group)
    expect(group).toHaveAttribute('data-slot', 'button-group')
    expect(group).toHaveClass('flex-col', 'w-full')
    expect(cancel).toHaveAttribute('value', 'cancel')
    expect(cancel).not.toHaveAttribute('aria-pressed')
    expect(cancel.tabIndex).toBe(0)
    expect(save.tabIndex).toBe(0)

    cancel.focus()
    fireEvent.keyDown(cancel, { key: 'ArrowDown' })
    expect(cancel).toHaveFocus()
    expect(save).not.toHaveFocus()
    fireEvent.click(cancel)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(cancel).not.toHaveAttribute('aria-pressed')
  })

  it('keeps nested groups independent and joins only each group’s direct buttons', () => {
    const onUndo = vi.fn()
    const onPaste = vi.fn()
    const { getByRole } = render(
      <ButtonGroup aria-label="Editor commands" className="gap-space-2">
        <ButtonGroup aria-label="History">
          <Button onClick={onUndo}>Undo</Button>
          <Button>Redo</Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Clipboard" orientation="vertical">
          <Button>Copy</Button>
          <Button onClick={onPaste}>Paste</Button>
        </ButtonGroup>
      </ButtonGroup>,
    )

    expect(getByRole('group', { name: 'Editor commands' })).toHaveClass('gap-space-2')
    expect(getByRole('group', { name: 'History' })).toHaveAttribute('data-slot', 'button-group')
    expect(getByRole('group', { name: 'Clipboard' })).toHaveClass('flex-col')
    for (const name of ['Undo', 'Redo', 'Copy', 'Paste']) {
      const button = getByRole('button', { name })
      expect(button).not.toHaveAttribute('aria-pressed')
      expect(button.tabIndex).toBe(0)
    }
    fireEvent.click(getByRole('button', { name: 'Undo' }))
    fireEvent.click(getByRole('button', { name: 'Paste' }))
    expect(onUndo).toHaveBeenCalledTimes(1)
    expect(onPaste).toHaveBeenCalledTimes(1)
  })

  it('rejects the removed selection API at the type boundary', () => {
    const removedToggleMode: ButtonGroupProps = {
      // @ts-expect-error ButtonGroup only owns grouping and layout.
      toggleMode: 'single',
    }
    const removedValue: ButtonGroupProps = {
      // @ts-expect-error ButtonGroup does not own selection values.
      value: 'save',
    }
    const removedDefaultValue: ButtonGroupProps = {
      // @ts-expect-error ButtonGroup does not own selection values.
      defaultValue: ['save'],
    }
    const removedChange: ButtonGroupProps = {
      // @ts-expect-error ButtonGroup does not own selection callbacks.
      onValueChange: () => {},
    }
    const removedDisabled: ButtonGroupProps = {
      // @ts-expect-error ButtonGroup does not propagate disabled state.
      disabled: true,
    }
    expect([removedToggleMode, removedValue, removedDefaultValue, removedChange, removedDisabled]).toHaveLength(5)
  })
})
