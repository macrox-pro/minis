import type { ClipboardEvent, ComponentProps, KeyboardEvent, ReactNode } from 'react'
import { useId, useRef } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { iconSize } from './adornment'

const pinInputVariants = tv({
  base: 'inline-flex items-center gap-(--minis-gap-control-sm)',
})

const pinCellVariants = tv({
  base: 'rounded-control border border-border bg-background text-center text-(length:--minis-font-size-headline) leading-(--minis-line-height-headline) font-(weight:--minis-font-weight-2) text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled)',
  variants: {
    size: {
      sm: 'size-control-sm',
      md: 'size-control-md',
      lg: 'size-control-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

type PinInputProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  VariantProps<typeof pinCellVariants> & {
    length?: number
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    mask?: boolean
    disabled?: boolean
    name?: string
    before?: ReactNode
    after?: ReactNode
  }

function digitsOnly(value: string, length: number) {
  return value.replace(/\D/g, '').slice(0, length)
}

function PinInput({
  length = 4,
  size,
  value,
  defaultValue = '',
  onValueChange,
  mask = false,
  disabled,
  name,
  before,
  after,
  className,
  ...props
}: PinInputProps) {
  const count = Math.max(2, length)
  const [current, setCurrent] = useControllableState({
    value: value !== undefined ? digitsOnly(value, count) : undefined,
    defaultValue: digitsOnly(defaultValue, count),
    onChange: onValueChange,
  })
  const refs = useRef<Array<HTMLInputElement | null>>([])
  const groupId = useId()

  function commit(next: string, focusIndex?: number) {
    const normalized = digitsOnly(next, count)
    setCurrent(normalized)
    if (focusIndex != null) refs.current[Math.min(count - 1, Math.max(0, focusIndex))]?.focus()
  }

  function handleChange(index: number, nextChar: string) {
    const char = nextChar.replace(/\D/g, '').slice(-1)
    const chars = current.padEnd(count, ' ').split('')
    chars[index] = char || ' '
    const next = chars.join('').replace(/ /g, '')
    commit(next, char ? index + 1 : index)
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace') {
      event.preventDefault()
      if (current[index]) {
        commit(current.slice(0, index) + current.slice(index + 1), index)
      } else if (index > 0) {
        commit(current.slice(0, index - 1) + current.slice(index), index - 1)
      }
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      refs.current[index - 1]?.focus()
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      refs.current[index + 1]?.focus()
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault()
    const pasted = digitsOnly(event.clipboardData.getData('text'), count)
    commit(pasted, pasted.length)
  }

  return (
    <div data-slot="pin-input" className={pinInputVariants({ className })} {...props}>
      {before != null ? (
        <span data-slot="pin-input-before" className={`shrink-0 text-muted-foreground ${iconSize[size ?? 'md']}`}>
          {before}
        </span>
      ) : null}
      {name != null ? <input type="hidden" name={name} value={current} /> : null}
      {Array.from({ length: count }, (_, index) => {
        const filled = current[index] ?? ''
        return (
          <input
            key={`${groupId}-${index}`}
            ref={(node) => {
              refs.current[index] = node
            }}
            data-slot="pin-input-cell"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            disabled={disabled}
            aria-label={`Digit ${index + 1} of ${count}`}
            value={mask && filled ? '•' : filled}
            className={pinCellVariants({ size })}
            onChange={(event) => handleChange(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={handlePaste}
            onFocus={(event) => event.currentTarget.select()}
          />
        )
      })}
      {after != null ? (
        <span data-slot="pin-input-after" className={`shrink-0 text-muted-foreground ${iconSize[size ?? 'md']}`}>
          {after}
        </span>
      ) : null}
    </div>
  )
}

export { PinInput, pinInputVariants }
export type { PinInputProps }
