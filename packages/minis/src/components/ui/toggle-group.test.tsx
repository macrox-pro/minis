import { fireEvent, render, within } from '@testing-library/react'
import { Fragment, createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Toggle } from './toggle'
import { ToggleGroup } from './toggle-group'
import type { ToggleGroupProps } from './toggle-group'

describe('ToggleGroup', () => {
  it('manages single selection with readonly arrays, clear-on-reselect, and controlled refusal', () => {
    const onValueChange = vi.fn()
    const standaloneChange = vi.fn()
    const ref = createRef<HTMLDivElement>()
    const { getByRole, queryByRole, rerender } = render(
      <ToggleGroup
        ref={ref}
        defaultValue={['left', 'center', 'left']}
        onValueChange={onValueChange}
        aria-label="Alignment"
      >
        <Toggle value="left" pressed={false} onPressedChange={standaloneChange}>
          Left
        </Toggle>
        <Toggle value="center">Center</Toggle>
        <Toggle value="right">Right</Toggle>
      </ToggleGroup>,
    )
    const group = getByRole('group', { name: 'Alignment' })
    const left = getByRole('button', { name: 'Left' })
    const center = getByRole('button', { name: 'Center' })
    expect(ref.current).toBe(group)
    expect(group).toHaveAttribute('data-slot', 'toggle-group')
    expect(queryByRole('radiogroup')).toBeNull()
    expect(queryByRole('radio')).toBeNull()
    expect(left).toHaveAttribute('aria-pressed', 'true')
    expect(center).toHaveAttribute('aria-pressed', 'false')
    expect(left.tabIndex).toBe(0)
    expect(center.tabIndex).toBe(-1)

    fireEvent.click(center)
    expect(onValueChange).toHaveBeenLastCalledWith(['center'])
    expect(center).toHaveAttribute('aria-pressed', 'true')
    expect(left).toHaveAttribute('aria-pressed', 'false')
    expect(center.tabIndex).toBe(0)
    expect(left.tabIndex).toBe(-1)
    fireEvent.click(center)
    expect(onValueChange).toHaveBeenLastCalledWith([])
    expect(onValueChange).toHaveBeenCalledTimes(2)
    expect(standaloneChange).not.toHaveBeenCalled()

    const controlledChange = vi.fn()
    rerender(
      <ToggleGroup value={['center', 'left', 'center']} onValueChange={controlledChange} aria-label="Alignment">
        <Toggle value="left">Left</Toggle>
        <Toggle value="center">Center</Toggle>
        <Toggle value="right">Right</Toggle>
      </ToggleGroup>,
    )
    fireEvent.click(getByRole('button', { name: 'Left' }))
    expect(controlledChange).toHaveBeenCalledWith(['left'])
    expect(getByRole('button', { name: 'Center' })).toHaveAttribute('aria-pressed', 'true')
    expect(getByRole('button', { name: 'Left' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('preserves multiple selection order and honors caller cancellation and disabled items', () => {
    const changes: (readonly string[])[] = []
    const onValueChange = vi.fn((next: readonly string[]) => changes.push(next))
    const preventedChange = vi.fn()
    const { getByRole, rerender } = render(
      <ToggleGroup multiple onValueChange={onValueChange} aria-label="Format">
        <Toggle value="bold">Bold</Toggle>
        <Toggle value="italic" onClick={(event) => event.preventDefault()} onPressedChange={preventedChange}>
          Italic
        </Toggle>
        <Toggle value="underline" disabled>
          Underline
        </Toggle>
        <Toggle value="strike">Strike</Toggle>
      </ToggleGroup>,
    )

    fireEvent.click(getByRole('button', { name: 'Italic' }))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(preventedChange).not.toHaveBeenCalled()
    fireEvent.click(getByRole('button', { name: 'Strike' }))
    fireEvent.click(getByRole('button', { name: 'Bold' }))
    fireEvent.click(getByRole('button', { name: 'Strike' }))
    expect(changes).toEqual([['strike'], ['strike', 'bold'], ['bold']])
    expect(getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true')
    expect(getByRole('button', { name: 'Strike' })).toHaveAttribute('aria-pressed', 'false')
    expect(getByRole('button', { name: 'Underline' })).toBeDisabled()
    expect(onValueChange).toHaveBeenCalledTimes(3)

    rerender(
      <ToggleGroup multiple value={['temporarily-missing', 'bold']} onValueChange={onValueChange} aria-label="Format">
        <Toggle value="bold">Bold</Toggle>
        <Toggle value="italic">Italic</Toggle>
      </ToggleGroup>,
    )
    fireEvent.click(getByRole('button', { name: 'Italic' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['temporarily-missing', 'bold', 'italic'])
  })

  it('uses one Tab stop, wraps horizontal arrows, and isolates nested keyboard scopes', () => {
    const onOuterChange = vi.fn()
    const onInnerChange = vi.fn()
    const { getByRole } = render(
      <ToggleGroup defaultValue={['outer-a']} onValueChange={onOuterChange} aria-label="Outer">
        <Toggle value="outer-a">Outer A</Toggle>
        <ToggleGroup defaultValue={['inner-b']} onValueChange={onInnerChange} aria-label="Inner">
          <Toggle value="inner-a">Inner A</Toggle>
          <Toggle value="inner-b">Inner B</Toggle>
        </ToggleGroup>
        <Toggle value="outer-b">Outer B</Toggle>
      </ToggleGroup>,
    )
    const outerA = getByRole('button', { name: 'Outer A' })
    const outerB = getByRole('button', { name: 'Outer B' })
    const innerA = getByRole('button', { name: 'Inner A' })
    const innerB = getByRole('button', { name: 'Inner B' })

    expect(outerA.tabIndex).toBe(0)
    expect(outerB.tabIndex).toBe(-1)
    expect(innerA.tabIndex).toBe(-1)
    expect(innerB.tabIndex).toBe(0)

    outerA.focus()
    fireEvent.keyDown(outerA, { key: 'ArrowRight' })
    expect(outerB).toHaveFocus()
    expect(outerB).toHaveAttribute('aria-pressed', 'false')
    expect(onOuterChange).not.toHaveBeenCalled()

    innerB.focus()
    fireEvent.keyDown(innerB, { key: 'ArrowRight' })
    expect(innerA).toHaveFocus()
    expect(onOuterChange).not.toHaveBeenCalled()
    expect(onInnerChange).not.toHaveBeenCalled()
    fireEvent.keyDown(innerA, { key: 'Enter' })
    expect(onInnerChange).not.toHaveBeenCalled()
  })

  it('supports vertical and RTL movement, skips disabled items, and recovers its Tab stop', () => {
    const { getByRole } = render(
      <ToggleGroup orientation="vertical" aria-label="Vertical">
        <Toggle value="one">One</Toggle>
        <Toggle value="two" disabled>
          Two
        </Toggle>
        <Toggle value="three">Three</Toggle>
      </ToggleGroup>,
    )
    const one = getByRole('button', { name: 'One' })
    const three = getByRole('button', { name: 'Three' })
    one.focus()
    fireEvent.keyDown(one, { key: 'ArrowDown' })
    expect(three).toHaveFocus()
    fireEvent.keyDown(three, { key: 'Home' })
    expect(one).toHaveFocus()
    fireEvent.keyDown(one, { key: 'End' })
    expect(three).toHaveFocus()

    const rtlView = render(
      <ToggleGroup orientation="horizontal" dir="rtl" defaultValue={['two']} aria-label="Horizontal RTL">
        <Toggle value="one">One</Toggle>
        <Toggle value="two" disabled>
          Two
        </Toggle>
        <Toggle value="three">Three</Toggle>
      </ToggleGroup>,
    )
    const rtlOne = within(rtlView.container).getByRole('button', { name: 'One' })
    const rtlThree = within(rtlView.container).getByRole('button', { name: 'Three' })
    expect(rtlOne.tabIndex).toBe(0)
    expect(rtlThree.tabIndex).toBe(-1)
    rtlOne.focus()
    fireEvent.keyDown(rtlOne, { key: 'ArrowRight' })
    expect(rtlThree).toHaveFocus()

    const disabledView = render(
      <ToggleGroup disabled aria-label="All disabled">
        <Toggle value="one">One</Toggle>
        <Toggle value="two">Two</Toggle>
      </ToggleGroup>,
    )
    expect(within(disabledView.container).getByRole('button', { name: 'One' }).tabIndex).toBe(-1)
    expect(within(disabledView.container).getByRole('button', { name: 'Two' }).tabIndex).toBe(-1)
  })

  it('moves the Tab stop to an enabled item when the active Toggle is disabled or removed', () => {
    const view = render(
      <ToggleGroup aria-label="Dynamic">
        <Toggle value="one">One</Toggle>
        <Toggle value="two">Two</Toggle>
        <Toggle value="three">Three</Toggle>
      </ToggleGroup>,
    )
    const two = view.getByRole('button', { name: 'Two' })
    two.focus()
    fireEvent.keyDown(two, { key: 'ArrowRight' })
    const three = view.getByRole('button', { name: 'Three' })
    expect(three).toHaveFocus()
    expect(three.tabIndex).toBe(0)

    view.rerender(
      <ToggleGroup aria-label="Dynamic">
        <Toggle value="one">One</Toggle>
        <Toggle value="two">Two</Toggle>
        <Toggle value="three" disabled>
          Three
        </Toggle>
      </ToggleGroup>,
    )
    expect(view.getByRole('button', { name: 'One' }).tabIndex).toBe(0)
    expect(view.getByRole('button', { name: 'Three' }).tabIndex).toBe(-1)

    view.rerender(
      <ToggleGroup aria-label="Dynamic">
        <Toggle value="two">Two</Toggle>
      </ToggleGroup>,
    )
    expect(view.getByRole('button', { name: 'Two' }).tabIndex).toBe(0)
  })

  it('keeps fragment toggles distinct by value and moves focus with the active value across reorder and removal', () => {
    const renderOptions = (order: 'alpha-beta' | 'beta-alpha' | 'alpha-only') => {
      const values =
        order === 'alpha-beta'
          ? (['alpha', 'beta'] as const)
          : order === 'beta-alpha'
            ? (['beta', 'alpha'] as const)
            : (['alpha'] as const)
      const option = (value: 'alpha' | 'beta') => (
        <Toggle key="same-child-key" value={value}>
          {value === 'alpha' ? 'Alpha' : 'Beta'}
        </Toggle>
      )
      return (
        <ToggleGroup defaultValue={['beta']} aria-label="Fragment options">
          <Fragment key="first-fragment">{values[0] ? option(values[0]) : null}</Fragment>
          <Fragment key="second-fragment">{values[1] ? option(values[1]) : null}</Fragment>
        </ToggleGroup>
      )
    }
    const view = render(renderOptions('alpha-beta'))
    const alpha = view.getByRole('button', { name: 'Alpha' })
    const beta = view.getByRole('button', { name: 'Beta' })
    const tabStops = () => view.container.querySelectorAll('[data-slot="toggle"][tabindex="0"]')

    expect(tabStops()).toHaveLength(1)
    expect(alpha.tabIndex).toBe(-1)
    expect(beta.tabIndex).toBe(0)
    beta.focus()

    view.rerender(renderOptions('beta-alpha'))
    const movedBeta = view.getByRole('button', { name: 'Beta' })
    expect(tabStops()).toHaveLength(1)
    expect(movedBeta).toHaveFocus()
    expect(movedBeta.tabIndex).toBe(0)

    view.rerender(renderOptions('alpha-only'))
    const remainingAlpha = view.getByRole('button', { name: 'Alpha' })
    expect(tabStops()).toHaveLength(1)
    expect(remainingAlpha).toHaveFocus()
    expect(remainingAlpha.tabIndex).toBe(0)
  })

  it('keeps fragment roving movement correct for duplicate React child keys in LTR and RTL', () => {
    const renderFragmentGroup = (direction: 'ltr' | 'rtl', defaultValue: readonly string[]) => (
      <ToggleGroup dir={direction} defaultValue={defaultValue} aria-label={`${direction} fragments`}>
        <Fragment key="first-fragment">
          <Toggle key="same-child-key" value="alpha">
            Alpha
          </Toggle>
        </Fragment>
        <Fragment key="second-fragment">
          <Toggle key="same-child-key" value="beta">
            Beta
          </Toggle>
        </Fragment>
      </ToggleGroup>
    )
    const ltr = render(renderFragmentGroup('ltr', ['beta']))
    const ltrAlpha = within(ltr.container).getByRole('button', { name: 'Alpha' })
    const ltrBeta = within(ltr.container).getByRole('button', { name: 'Beta' })
    const ltrTabStops = () => ltr.container.querySelectorAll('[data-slot="toggle"][tabindex="0"]')

    expect(ltrTabStops()).toHaveLength(1)
    ltrBeta.focus()
    fireEvent.keyDown(ltrBeta, { key: 'ArrowRight' })
    expect(ltrAlpha).toHaveFocus()
    fireEvent.keyDown(ltrAlpha, { key: 'End' })
    expect(ltrBeta).toHaveFocus()
    fireEvent.keyDown(ltrBeta, { key: 'Home' })
    expect(ltrAlpha).toHaveFocus()
    expect(ltrTabStops()).toHaveLength(1)

    const rtl = render(renderFragmentGroup('rtl', ['alpha']))
    const rtlAlpha = within(rtl.container).getByRole('button', { name: 'Alpha' })
    const rtlBeta = within(rtl.container).getByRole('button', { name: 'Beta' })
    const rtlTabStops = () => rtl.container.querySelectorAll('[data-slot="toggle"][tabindex="0"]')

    expect(rtlTabStops()).toHaveLength(1)
    rtlAlpha.focus()
    fireEvent.keyDown(rtlAlpha, { key: 'ArrowRight' })
    expect(rtlBeta).toHaveFocus()
    fireEvent.keyDown(rtlBeta, { key: 'ArrowLeft' })
    expect(rtlAlpha).toHaveFocus()
    expect(rtlTabStops()).toHaveLength(1)
  })

  it('keeps missing identities inert and rejects the removed ButtonGroup selection API', () => {
    const onValueChange = vi.fn()
    const { getByRole } = render(
      <ToggleGroup onValueChange={onValueChange} aria-label="Incomplete">
        <Toggle>Missing value</Toggle>
        <Toggle value="">Empty value</Toggle>
        <Toggle value="valid">Valid</Toggle>
      </ToggleGroup>,
    )
    const missing = getByRole('button', { name: 'Missing value' })
    const empty = getByRole('button', { name: 'Empty value' })
    const valid = getByRole('button', { name: 'Valid' })
    expect(missing).toHaveAttribute('data-toggle-key', 'missing:0')
    expect(empty).toHaveAttribute('data-toggle-key', 'missing:1')
    expect(valid).toHaveAttribute('data-toggle-key', 'value:valid')
    fireEvent.click(missing)
    expect(onValueChange).not.toHaveBeenCalled()
    expect(missing).toHaveAttribute('aria-pressed', 'false')

    const removedProps: ToggleGroupProps = {
      // @ts-expect-error ToggleGroup uses multiple and array values, never toggleMode.
      toggleMode: 'single',
    }
    expect(removedProps).toEqual({ toggleMode: 'single' })
  })

  it('rejects duplicate nonempty group values across fragments', () => {
    expect(() =>
      render(
        <ToggleGroup aria-label="Duplicate values">
          <Fragment key="first-fragment">
            <Toggle key="same-child-key" value="shared">
              First
            </Toggle>
          </Fragment>
          <Fragment key="second-fragment">
            <Toggle key="same-child-key" value="shared">
              Second
            </Toggle>
          </Fragment>
        </ToggleGroup>,
      ),
    ).toThrowError('ToggleGroup values must be unique; duplicate value: shared')
  })
})
