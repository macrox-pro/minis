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
})
