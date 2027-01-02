import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import type { FormEvent, MouseEvent } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Toggle } from './toggle'
import type { ToggleProps } from './toggle'

describe('Toggle', () => {
  it('toggles uncontrolled native pressed state after the caller click handler', () => {
    const order: string[] = []
    const ref = createRef<HTMLButtonElement>()
    const onSubmit = vi.fn((event: FormEvent<HTMLFormElement>) => event.preventDefault())
    const { getByRole } = render(
      <form onSubmit={onSubmit}>
        <Toggle
          ref={ref}
          defaultPressed
          onClick={() => order.push('click')}
          onPressedChange={(pressed) => order.push(String(pressed))}
        >
          Pin
        </Toggle>
      </form>,
    )
    const toggle = getByRole('button', { name: 'Pin' })

    expect(ref.current).toBe(toggle)
    expect(toggle).toHaveAttribute('type', 'button')
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(toggle).toHaveAttribute('data-state', 'on')
    expect(toggle).toHaveClass('ring-inset', 'ring-current', 'bg-secondary')

    fireEvent.click(toggle)
    expect(order).toEqual(['click', 'false'])
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(toggle).toHaveAttribute('data-state', 'off')
    expect(toggle).not.toHaveClass('ring-inset')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('keeps controlled state until the owner updates it and honors click cancellation', () => {
    const onPressedChange = vi.fn()
    const onClick = vi.fn((event: MouseEvent<HTMLButtonElement>) => event.preventDefault())
    const { getByRole, rerender } = render(
      <Toggle pressed={true} onPressedChange={onPressedChange} onClick={onClick}>
        Pin
      </Toggle>,
    )
    const toggle = getByRole('button', { name: 'Pin' })

    fireEvent.click(toggle)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onPressedChange).not.toHaveBeenCalled()
    expect(toggle).toHaveAttribute('aria-pressed', 'true')

    rerender(
      <Toggle pressed={true} onPressedChange={onPressedChange} onClick={() => {}}>
        Pin
      </Toggle>,
    )
    fireEvent.click(toggle)
    expect(onPressedChange).toHaveBeenCalledWith(false)
    expect(toggle).toHaveAttribute('aria-pressed', 'true')

    rerender(
      <Toggle pressed={false} onPressedChange={onPressedChange}>
        Pin
      </Toggle>,
    )
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
  })

  it('keeps stable accessible names and guards disabled and aria-disabled states', () => {
    const disabledChange = vi.fn()
    const ariaDisabledChange = vi.fn()
    const { getByRole } = render(
      <>
        <Toggle disabled aria-label="Disabled pin" onPressedChange={disabledChange} />
        <Toggle aria-disabled="true" aria-label="Unavailable pin" onPressedChange={ariaDisabledChange} />
      </>,
    )
    const disabled = getByRole('button', { name: 'Disabled pin' })
    const ariaDisabled = getByRole('button', { name: 'Unavailable pin' })

    expect(disabled).toBeDisabled()
    fireEvent.click(disabled)
    fireEvent.click(ariaDisabled)
    expect(disabledChange).not.toHaveBeenCalled()
    expect(ariaDisabledChange).not.toHaveBeenCalled()
    expect(disabled).toHaveAttribute('aria-pressed', 'false')
    expect(ariaDisabled).toHaveAttribute('aria-pressed', 'false')
  })

  it('rejects link and loading APIs so Toggle remains a native pressed button', () => {
    const removedLinkProps: ToggleProps = {
      // @ts-expect-error Toggle cannot render an anchor.
      href: '#pin',
    }
    const removedLoadingProps: ToggleProps = {
      // @ts-expect-error Toggle has no Button loading state.
      loading: true,
    }
    const removedCustomRootProps: ToggleProps = {
      // @ts-expect-error Toggle always renders a native button.
      Component: 'a',
    }
    const removedEffectProps: ToggleProps = {
      // @ts-expect-error Toggle has no Button effect API.
      effect: 'sheen',
    }
    expect(removedLinkProps).toEqual({ href: '#pin' })
    expect(removedLoadingProps).toEqual({ loading: true })
    expect(removedCustomRootProps).toEqual({ Component: 'a' })
    expect(removedEffectProps).toEqual({ effect: 'sheen' })
  })
})
