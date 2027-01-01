import { useMergeRefs } from '@floating-ui/react'
import type { ClipboardEvent, ComponentProps, FocusEvent, KeyboardEvent, ReactNode, Ref } from 'react'
import { useCallback, useEffect, useRef } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { formatPinDigitLabel } from '../../lib/labels'
import { useFieldControl, useFieldGroup } from './field-context'
import { useControllableState } from '../../lib/controllable-state'
import { Adorned } from './adornment'

const pinInputVariants = tv({
  base: 'inline-flex max-w-full flex-wrap items-center gap-space-2',
})

const pinCellVariants = tv({
  base: 'shrink-0 rounded-control border border-border bg-background text-center text-size-headline leading-headline font-weight-2 text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-disabled',
  variants: {
    size: {
      sm: 'size-control-sm',
      md: 'size-control-md',
      lg: 'size-control-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

/**
 * A row of native digit inputs acting as one PIN control. `id` and `ref` land on
 * the first cell, and `aria-describedby` and `aria-invalid` apply to every cell,
 * so `Field` and `Controller` wiring works. The group reports `onBlur` once,
 * only when focus leaves the whole row. A hidden input carries the combined
 * value when `name` is set; the value contract is `Controller`-based
 * (`value` plus `onValueChange`).
 */
type PinInputProps = Omit<ComponentProps<'div'>, 'ref' | 'defaultValue' | 'onChange'> &
  VariantProps<typeof pinCellVariants> & {
    /** Number of digit cells, at least 2. */
    length?: number
    value?: string
    defaultValue?: string
    /** Called with the combined digits after every edit. */
    onValueChange?: (value: string) => void
    /** Builds each accessible digit name from a zero-based index and the cell count. */
    getDigitLabel?: (index: number, count: number) => string
    /** Render bullets instead of digits. */
    mask?: boolean
    disabled?: boolean
    /** Submits the combined value under this name through a hidden input. */
    name?: string
    before?: ReactNode
    after?: ReactNode
    /** Applied to the first cell. */
    id?: string
    /** Ref to the first cell. */
    ref?: Ref<HTMLInputElement>
  }

function digitsOnly(value: string, length: number) {
  return value.replace(/\D/g, '').slice(0, length)
}

/** The kit PIN input: native digit cells acting as one field. */
function PinInput(controlProps: PinInputProps) {
  const {
    length = 4,
    size,
    value,
    defaultValue = '',
    onValueChange,
    getDigitLabel,
    mask = false,
    disabled,
    name,
    before,
    after,
    id,
    ref,
    onBlur,
    onKeyDown,
    onPaste,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    className,
    ...props
  } = useFieldControl(controlProps)
  const labelledBy = useFieldGroup(props)
  const count = Number.isFinite(length) ? Math.max(2, Math.trunc(length)) : 4
  const [stored, setCurrent] = useControllableState({
    value: value !== undefined ? digitsOnly(value, count) : undefined,
    defaultValue: digitsOnly(defaultValue, count),
    onChange: onValueChange,
  })
  const previousCountRef = useRef(count)
  useEffect(() => {
    const previousCount = previousCountRef.current
    previousCountRef.current = count
    if (count >= previousCount) return

    if (value !== undefined) {
      const previousValue = digitsOnly(value, previousCount)
      const nextValue = digitsOnly(value, count)
      if (previousValue !== nextValue) onValueChange?.(nextValue)
      return
    }

    const previousValue = stored.slice(0, previousCount)
    const nextValue = previousValue.slice(0, count)
    if (previousValue !== nextValue) setCurrent(nextValue)
  }, [count, onValueChange, setCurrent, stored, value])

  const current = stored.slice(0, count)
  const moving = useRef(false)
  const refs = useRef<Array<HTMLInputElement | null>>([])
  const registerFirst = useCallback((node: HTMLInputElement | null) => {
    refs.current[0] = node
  }, [])
  const firstRef = useMergeRefs([registerFirst, ref])
  const cellClassName = pinCellVariants({ size })

  function commit(next: string, focusIndex: number) {
    if (disabled) return
    setCurrent(next.slice(0, count))
    moving.current = true
    refs.current[Math.min(count - 1, focusIndex)]?.focus()
    moving.current = false
  }

  function handleChange(index: number, nextChar: string) {
    // The public value is a contiguous digit string. Fill its first gap.
    const position = Math.min(index, current.length)
    const char = nextChar.replace(/\D/g, '').slice(-1)
    if (nextChar && !char) return
    const next = current.slice(0, position) + char + current.slice(position + 1)
    commit(next, char ? position + 1 : position)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (!(event.target instanceof HTMLInputElement) || event.target.dataset.index == null) return
    const index = Number(event.target.dataset.index)
    if (disabled || event.defaultPrevented) return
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

  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    onPaste?.(event)
    if (
      disabled ||
      event.defaultPrevented ||
      !(event.target instanceof HTMLInputElement) ||
      event.target.dataset.index == null
    )
      return
    event.preventDefault()
    const pasted = digitsOnly(event.clipboardData.getData('text'), count)
    if (pasted) commit(pasted, pasted.length)
  }

  function handleGroupBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onBlur?.(event)
  }

  return (
    <div
      data-slot="pin-input"
      className={pinInputVariants({ className })}
      {...props}
      role={props.role ?? 'group'}
      aria-labelledby={labelledBy}
      onBlur={handleGroupBlur}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
    >
      <Adorned
        slot="pin-input"
        layout="inline"
        className="min-w-0 flex-wrap"
        size={size ?? null}
        before={before}
        after={after}
      >
        <>
          {name != null ? <input type="hidden" name={name} value={current} disabled={disabled} /> : null}
          {Array.from({ length: count }, (_, index) => {
            const filled = current[index] ?? ''
            const first = index === 0
            return (
              <input
                key={index}
                ref={
                  first
                    ? firstRef
                    : (node) => {
                        refs.current[index] = node
                      }
                }
                id={first ? id : undefined}
                data-slot="pin-input-cell"
                inputMode="numeric"
                autoComplete={first ? 'one-time-code' : 'off'}
                maxLength={1}
                disabled={disabled}
                aria-label={getDigitLabel?.(index, count) ?? formatPinDigitLabel(index, count)}
                aria-describedby={ariaDescribedBy}
                aria-invalid={ariaInvalid}
                value={mask && filled ? '•' : filled}
                className={cellClassName}
                onChange={(event) => handleChange(index, event.target.value)}
                data-index={index}
                tabIndex={index > current.length ? -1 : undefined}
                onFocus={(event) => {
                  if (!moving.current && index > current.length) refs.current[current.length]?.focus()
                  else event.currentTarget.select()
                }}
              />
            )
          })}
        </>
      </Adorned>
    </div>
  )
}

export { PinInput, pinInputVariants }
export type { PinInputProps }
