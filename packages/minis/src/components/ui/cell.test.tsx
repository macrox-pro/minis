import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Cell } from './cell'
import { Switch } from './switch'

describe('Cell', () => {
  it('presses a selectable row', () => {
    const onClick = vi.fn()
    const { getByRole } = render(
      <Cell subtitle="Unread" onClick={onClick} selected>
        Inbox
      </Cell>,
    )
    const button = getByRole('button', { name: /Inbox/ })
    expect(button).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(button.querySelector('[data-slot="cell-subtitle"] [data-slot="caption"]')).toHaveTextContent('Unread')
  })

  it('ignores Enter and Space pressed on a nested control', () => {
    const onClick = vi.fn()
    const { getByLabelText } = render(
      <Cell onClick={onClick} after={<Switch aria-label="Notifications" />}>
        Inbox
      </Cell>,
    )
    const toggle = getByLabelText('Notifications')

    fireEvent.keyDown(toggle, { key: ' ' })
    fireEvent.keyDown(toggle, { key: 'Enter' })

    expect(onClick).not.toHaveBeenCalled()
  })

  it('does not press when the caller prevents the key', () => {
    const onClick = vi.fn()
    const { getByRole } = render(
      <Cell onClick={onClick} onKeyDown={(event) => event.preventDefault()}>
        Inbox
      </Cell>,
    )

    fireEvent.keyDown(getByRole('button', { name: /Inbox/ }), { key: 'Enter' })

    expect(onClick).not.toHaveBeenCalled()
  })

  it('isolates the switch label and forwarded input click from row activation', () => {
    const click = vi.fn()
    const { container, getByRole, getByText } = render(
      <Cell onClick={click} after={<Switch aria-label="Mute" />}>
        Inbox
      </Cell>,
    )
    fireEvent.click(container.querySelector('[data-slot=switch-control]')!)
    expect(getByRole('switch')).toBeChecked()
    expect(click).not.toHaveBeenCalled()
    fireEvent.click(getByText('Inbox'))
    expect(click).toHaveBeenCalledTimes(1)
  })

  it('uses a caption-sized subtitle, centered media slots and the wide gap', () => {
    const { container } = render(
      <Cell subtitle="3 unread" before={<span data-testid="leading" />} after={<span data-testid="trailing" />}>
        Inbox
      </Cell>,
    )
    const root = container.querySelector('[data-slot="cell"]')!
    expect(root).toHaveClass('gap-space-4')
    expect(root).not.toHaveClass('gap-space-2')

    const subtitle = container.querySelector('[data-slot="cell-subtitle"]')!
    expect(subtitle).toHaveClass('text-size-caption-1')
    expect(subtitle).toHaveClass('leading-caption-1')
    expect(subtitle).toHaveClass('text-muted-foreground')

    for (const slot of ['cell-before', 'cell-after'] as const) {
      const node = container.querySelector(`[data-slot="${slot}"]`)!
      expect(node).toHaveClass('flex', 'shrink-0', 'items-center', 'justify-center')
    }
  })

  it('disables a pressable row, keeps its selected state and guards activation', () => {
    const onClick = vi.fn()
    const { getByRole } = render(
      <Cell disabled selected onClick={onClick}>
        Inbox
      </Cell>,
    )
    const button = getByRole('button', { name: /Inbox/ })
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(button).toHaveAttribute('tabindex', '-1')
    expect(button).not.toHaveAttribute('disabled')
    expect(button).toHaveClass('bg-secondary')
    expect(button).toHaveClass('aria-disabled:opacity-disabled')
    expect(button).toHaveClass('aria-disabled:cursor-not-allowed')
    expect(button.className).toContain('not-aria-disabled:hover:bg-secondary')
    expect(button.className).toContain('not-aria-disabled:active:brightness-pressed')
    expect(button.className).not.toMatch(
      /(?:^|\s)(?:cursor-pointer|hover:bg-secondary|active:brightness-pressed)(?:\s|$)/,
    )

    fireEvent.click(button)
    fireEvent.keyDown(button, { key: 'Enter' })
    fireEvent.keyDown(button, { key: ' ' })

    expect(onClick).not.toHaveBeenCalled()
  })

  it('matches Button precedence for disabled and aria-disabled', () => {
    const onClick = vi.fn()
    const { getByRole, rerender } = render(
      <Cell disabled={false} aria-disabled="true" onClick={onClick}>
        Inbox
      </Cell>,
    )
    const ariaRow = getByRole('button', { name: /Inbox/ })
    expect(ariaRow).toHaveAttribute('aria-disabled', 'true')
    expect(ariaRow).toHaveAttribute('tabindex', '-1')
    fireEvent.click(ariaRow)
    expect(onClick).not.toHaveBeenCalled()

    rerender(
      <Cell disabled aria-disabled={false} onClick={onClick}>
        Inbox
      </Cell>,
    )
    const disabledRow = getByRole('button', { name: /Inbox/ })
    expect(disabledRow).toHaveAttribute('aria-disabled', 'true')
    expect(disabledRow).not.toHaveAttribute('aria-disabled', 'false')
    fireEvent.click(disabledRow)
    expect(onClick).not.toHaveBeenCalled()

    rerender(
      <Cell aria-disabled={false} onClick={onClick}>
        Inbox
      </Cell>,
    )
    const enabledRow = getByRole('button', { name: /Inbox/ })
    expect(enabledRow).toHaveAttribute('aria-disabled', 'false')
    expect(enabledRow).toHaveAttribute('tabindex', '0')
    fireEvent.click(enabledRow)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('dims and marks a static row disabled without button semantics', () => {
    const { container, queryByRole } = render(<Cell disabled>Inbox</Cell>)
    const row = container.querySelector('[data-slot="cell"]')!

    expect(queryByRole('button')).toBeNull()
    expect(row).not.toHaveAttribute('role')
    expect(row).not.toHaveAttribute('tabindex')
    expect(row).not.toHaveAttribute('aria-pressed')
    expect(row).not.toHaveAttribute('disabled')
    expect(row).toHaveAttribute('aria-disabled', 'true')
    expect(row).toHaveClass('aria-disabled:opacity-disabled')
  })

  it('keeps a disabled nested control independent from a disabled row', () => {
    const onClick = vi.fn()
    const { getByLabelText, getByRole } = render(
      <Cell disabled onClick={onClick} after={<Switch aria-label="Mute" disabled />}>
        Inbox
      </Cell>,
    )
    const toggle = getByLabelText('Mute')
    expect(toggle).toBeDisabled()

    fireEvent.click(toggle)
    fireEvent.click(getByRole('button', { name: /Inbox/ }))
    expect(onClick).not.toHaveBeenCalled()
  })
})
