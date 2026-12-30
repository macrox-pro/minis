import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { FieldPopupPicker } from './field-popup'
import { IconButton } from './icon-button'
import { quietIconButtonVariants } from './internal-icon-button'

describe('FieldPopupPicker trigger', () => {
  it('uses the quiet IconButton recipe and preserves the popup button contract', () => {
    const { getByRole } = render(
      <FieldPopupPicker
        slot="test-picker"
        label="Open picker"
        dialogLabel="Choose an item"
        focusSelector="[data-testid='picker-target']"
        icon={<svg aria-hidden="true" />}
      >
        {() => <button data-testid="picker-target">Picker content</button>}
      </FieldPopupPicker>,
    )
    const trigger = getByRole('button', { name: 'Open picker' })

    expect(trigger).toHaveAttribute('data-slot', 'test-picker')
    expect(trigger).toHaveAttribute('type', 'button')
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveClass(
      'size-control-sm',
      'bg-transparent',
      'text-muted-foreground',
      'hover:bg-secondary',
      'hover:text-foreground',
      'active:brightness-100',
      'focus-visible:ring-2',
    )
    expect(trigger.className).not.toContain('color-mix')
    expect(trigger.className).not.toContain('active:brightness-pressed')
    expect(trigger.className).toContain('[&_svg]:size-icon-sm')
  })

  it('keeps caller quiet-style overrides when composed with IconButton', () => {
    const className = quietIconButtonVariants({ className: 'text-primary hover:bg-accent active:brightness-110' })
    const { getByRole } = render(
      <IconButton aria-label="Action" size="sm" className={className}>
        <svg aria-hidden="true" />
      </IconButton>,
    )
    const button = getByRole('button', { name: 'Action' })

    expect(button).toHaveClass('text-primary', 'hover:bg-accent', 'active:brightness-110')
    expect(button.className).not.toContain('text-muted-foreground')
    expect(button.className).not.toContain('hover:bg-secondary')
    expect(button.className).not.toContain('active:brightness-100')
  })
})
