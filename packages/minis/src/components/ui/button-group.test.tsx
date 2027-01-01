import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Button } from './button'
import { ButtonGroup } from './button-group'

describe('ButtonGroup', () => {
  it('keeps ordinary groups layout-only and isolates descendants from a managed ancestor', () => {
    const onValueChange = vi.fn()
    const nestedClick = vi.fn()
    const actionClick = vi.fn()
    const { container, getByRole } = render(
      <ButtonGroup toggleMode="single" defaultValue="a" onValueChange={onValueChange} aria-label="Outer">
        <Button value="a">A</Button>
        <ButtonGroup aria-label="Inner">
          <Button value="a" onClick={nestedClick}>
            Nested
          </Button>
          <Button onClick={actionClick}>Action</Button>
        </ButtonGroup>
      </ButtonGroup>,
    )
    expect(getByRole('button', { name: 'A' })).toHaveAttribute('aria-pressed', 'true')
    const nested = getByRole('button', { name: 'Nested' })
    expect(nested).not.toHaveAttribute('aria-pressed')
    fireEvent.click(nested)
    expect(nestedClick).toHaveBeenCalledTimes(1)
    expect(onValueChange).not.toHaveBeenCalled()

    const action = getByRole('button', { name: 'Action' })
    expect(action).not.toHaveAttribute('aria-pressed')
    fireEvent.click(action)
    expect(actionClick).toHaveBeenCalledTimes(1)
    expect(container.querySelectorAll('[data-slot="button-group"][role="group"]')).toHaveLength(2)
  })

  it('manages single selection, clears on reselect, and respects controlled refusal', () => {
    const onValueChange = vi.fn()
    const { getByRole, rerender } = render(
      <ButtonGroup toggleMode="single" defaultValue="left" onValueChange={onValueChange} aria-label="Align">
        <Button value="left">Left</Button>
        <Button value="center">Center</Button>
      </ButtonGroup>,
    )
    const left = getByRole('button', { name: 'Left' })
    const center = getByRole('button', { name: 'Center' })
    expect(left).toHaveAttribute('aria-pressed', 'true')
    expect(left).toHaveClass('ring-inset', 'ring-current')
    expect(center).toHaveAttribute('aria-pressed', 'false')
    expect(center).not.toHaveClass('ring-inset')

    fireEvent.click(center)
    expect(center).toHaveAttribute('aria-pressed', 'true')
    expect(left).toHaveAttribute('aria-pressed', 'false')
    expect(onValueChange).toHaveBeenLastCalledWith('center')
    expect(onValueChange).toHaveBeenCalledTimes(1)

    fireEvent.click(center)
    expect(center).toHaveAttribute('aria-pressed', 'false')
    expect(onValueChange).toHaveBeenLastCalledWith(null)
    expect(onValueChange).toHaveBeenCalledTimes(2)

    const controlledChange = vi.fn()
    rerender(
      <ButtonGroup toggleMode="single" value="left" onValueChange={controlledChange} aria-label="Align">
        <Button value="left">Left</Button>
        <Button value="center">Center</Button>
      </ButtonGroup>,
    )
    const controlledCenter = getByRole('button', { name: 'Center' })
    fireEvent.click(controlledCenter)
    expect(controlledCenter).toHaveAttribute('aria-pressed', 'false')
    expect(getByRole('button', { name: 'Left' })).toHaveAttribute('aria-pressed', 'true')
    expect(controlledChange).toHaveBeenLastCalledWith('center')
    fireEvent.click(getByRole('button', { name: 'Left' }))
    expect(controlledChange).toHaveBeenLastCalledWith(null)
    expect(controlledChange).toHaveBeenCalledTimes(2)
  })

  it('manages multiple selection in insertion order and honors controlled arrays', () => {
    const onValueChange = vi.fn()
    const { getByRole, rerender } = render(
      <ButtonGroup toggleMode="multiple" onValueChange={onValueChange} aria-label="Format">
        <Button value="bold">Bold</Button>
        <Button value="italic">Italic</Button>
        <Button value="underline">Underline</Button>
      </ButtonGroup>,
    )
    fireEvent.click(getByRole('button', { name: 'Italic' }))
    fireEvent.click(getByRole('button', { name: 'Bold' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['italic', 'bold'])
    expect(getByRole('button', { name: 'Italic' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(getByRole('button', { name: 'Italic' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['bold'])
    expect(onValueChange).toHaveBeenCalledTimes(3)

    rerender(
      <ButtonGroup
        toggleMode="multiple"
        value={['bold', 'underline']}
        onValueChange={onValueChange}
        aria-label="Format"
      >
        <Button value="bold">Bold</Button>
        <Button value="italic">Italic</Button>
        <Button value="underline">Underline</Button>
      </ButtonGroup>,
    )
    expect(getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true')
    expect(getByRole('button', { name: 'Italic' })).toHaveAttribute('aria-pressed', 'false')
    expect(getByRole('button', { name: 'Underline' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(getByRole('button', { name: 'Italic' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['bold', 'underline', 'italic'])
  })

  it('runs onClick before toggling, honors preventDefault, and guards disabled, loading and aria-disabled', () => {
    const order: string[] = []
    const onValueChange = vi.fn(() => {
      order.push('change')
    })
    const { getByRole } = render(
      <ButtonGroup toggleMode="single" onValueChange={onValueChange} aria-label="Guards">
        <Button
          value="click"
          onClick={() => {
            order.push('click')
          }}
        >
          Click
        </Button>
        <Button
          value="prevent"
          onClick={(event) => {
            order.push('prevent')
            event.preventDefault()
          }}
        >
          Prevent
        </Button>
        <Button value="disabled" disabled>
          Disabled
        </Button>
        <Button value="loading" loading>
          Loading
        </Button>
        <Button value="aria" aria-disabled="true">
          Aria
        </Button>
      </ButtonGroup>,
    )
    fireEvent.click(getByRole('button', { name: 'Click' }))
    expect(order).toEqual(['click', 'change'])
    fireEvent.click(getByRole('button', { name: 'Prevent' }))
    expect(order).toEqual(['click', 'change', 'prevent'])
    expect(getByRole('button', { name: 'Prevent' })).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(getByRole('button', { name: 'Disabled' }))
    fireEvent.click(getByRole('button', { name: 'Loading' }))
    fireEvent.click(getByRole('button', { name: 'Aria' }))
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(getByRole('button', { name: 'Disabled' })).toBeDisabled()
    expect(getByRole('button', { name: 'Loading' })).toBeDisabled()
    expect(getByRole('button', { name: 'Aria' })).toHaveAttribute('aria-pressed', 'false')

    const disabledChange = vi.fn()
    const { getByRole: getDisabledGroupButton } = render(
      <ButtonGroup toggleMode="single" disabled onValueChange={disabledChange} aria-label="Disabled group">
        <Button value="a">A</Button>
      </ButtonGroup>,
    )
    const groupButton = getDisabledGroupButton('button', { name: 'A' })
    expect(groupButton).toBeDisabled()
    expect(groupButton).toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(groupButton)
    expect(disabledChange).not.toHaveBeenCalled()
  })

  it('manages only value-bearing native Buttons and ignores standalone pressed props in the group', () => {
    const onValueChange = vi.fn()
    const onPressedChange = vi.fn()
    const actionClick = vi.fn()
    const { getByRole } = render(
      <ButtonGroup toggleMode="single" defaultValue="a" onValueChange={onValueChange} aria-label="Mixed">
        <Button value="a" pressed={false} onPressedChange={onPressedChange}>
          A
        </Button>
        <Button onClick={actionClick}>Action</Button>
        <Button Component="a" href="#link" value="link" onClick={(event) => event.preventDefault()}>
          Link
        </Button>
      </ButtonGroup>,
    )
    const a = getByRole('button', { name: 'A' })
    expect(a).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(a)
    expect(onValueChange).toHaveBeenLastCalledWith(null)
    expect(onPressedChange).not.toHaveBeenCalled()

    const action = getByRole('button', { name: 'Action' })
    expect(action).not.toHaveAttribute('aria-pressed')
    fireEvent.click(action)
    expect(actionClick).toHaveBeenCalledTimes(1)

    const link = getByRole('link', { name: 'Link' })
    expect(link).not.toHaveAttribute('aria-pressed')
  })

  it('keeps labelled group role and native button semantics without radio or arrow behavior', () => {
    const onValueChange = vi.fn()
    const { getByRole, queryByRole } = render(
      <ButtonGroup toggleMode="single" defaultValue="a" onValueChange={onValueChange} aria-label="Semantics">
        <Button value="a">A</Button>
        <Button value="b">B</Button>
      </ButtonGroup>,
    )
    const group = getByRole('group', { name: 'Semantics' })
    expect(group).toHaveAttribute('data-slot', 'button-group')
    expect(queryByRole('radiogroup')).toBeNull()
    expect(queryByRole('radio')).toBeNull()
    const b = getByRole('button', { name: 'B' })
    expect(b).toHaveClass('min-h-control-md')
    fireEvent.keyDown(b, { key: 'ArrowRight' })
    expect(onValueChange).not.toHaveBeenCalled()
    expect(getByRole('button', { name: 'A' })).toHaveAttribute('aria-pressed', 'true')
  })
})
