import type { ComponentProps, KeyboardEvent, ReactNode, Ref } from 'react'
import { useRef } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { useRoving } from '../../lib/use-roving'

const segmentedControlVariants = tv({
  base: 'inline-flex gap-(--minis-space-2) rounded-control bg-secondary p-(--minis-space-1)',
})

const segmentVariants = tv({
  base: 'inline-flex cursor-pointer items-center gap-(--minis-space-2) rounded-control px-(--minis-space-3) py-(--minis-space-1) text-(length:--minis-font-size-subheadline-1) leading-(--minis-line-height-subheadline-1) has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-(--minis-opacity-disabled) has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring [&_svg]:size-icon-sm',
  variants: {
    selected: {
      true: 'bg-background text-foreground',
      false: 'text-muted-foreground',
    },
  },
  defaultVariants: { selected: false },
})

const segmentedControlRecipe = defineVariants({
  slots: {
    input: 'sr-only',
    icon: 'inline-flex shrink-0',
  },
})

const segmentedControlSlotVariants = tv(segmentedControlRecipe)

type SegmentedControlItem = {
  value: string
  label: ReactNode
  icon?: ReactNode
  disabled?: boolean
}

/**
 * A native radio group wearing the kit segmented look. Each item renders a
 * visually hidden `input[type=radio]` inside its segment label, so
 * `{...register(name)}` works and the group submits under one `name`. `id` and
 * `ref` land on the first radio; `onBlur`, `onFocus`, and the aria attributes
 * apply to every radio. Arrow keys move the selection and the focus; ArrowDown
 * and ArrowUp act like ArrowRight and ArrowLeft.
 */
type SegmentedControlProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange' | 'id' | 'ref'> & {
  items?: SegmentedControlItem[]
  value?: string
  defaultValue?: string
  /** Called with the selected value after a click or a key select. */
  onValueChange?: (value: string) => void
  /** Submitted with every radio input under one group name. */
  name?: string
  /** Applied to the first radio input. */
  id?: string
  /** Ref to the first radio input. */
  ref?: Ref<HTMLInputElement>
}

/** The kit segmented control: one native radio per segment. */
function SegmentedControl({
  items,
  value,
  defaultValue,
  onValueChange,
  onBlur,
  onFocus,
  onKeyDown,
  name,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  className,
  children,
  id,
  ref,
  ...props
}: SegmentedControlProps) {
  const first = items?.[0]?.value ?? ''
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue: defaultValue ?? first,
    onChange: onValueChange,
  })
  const inputRefs = useRef(new Map<string, HTMLInputElement>())
  const slots = segmentedControlSlotVariants()

  const roving = useRoving({
    values: items?.map((item) => item.value) ?? [],
    current,
    onSelect: (next) => {
      setCurrent(next)
      inputRefs.current.get(next)?.focus()
    },
    isDisabled: (next) => items?.find((item) => item.value === next)?.disabled ?? false,
  })

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    if (event.key === 'ArrowDown') {
      roving({ key: 'ArrowRight', preventDefault: () => event.preventDefault() } as KeyboardEvent<HTMLDivElement>)
      return
    }
    if (event.key === 'ArrowUp') {
      roving({ key: 'ArrowLeft', preventDefault: () => event.preventDefault() } as KeyboardEvent<HTMLDivElement>)
      return
    }
    roving(event)
  }

  return (
    <div
      role="radiogroup"
      data-slot="segmented-control"
      className={segmentedControlVariants({ className })}
      {...props}
      onKeyDown={handleKeyDown}
    >
      {items?.map((item, index) => {
        const selected = item.value === current
        return (
          <label key={item.value} data-slot="segmented-control-item" className={segmentVariants({ selected })}>
            <input
              ref={(node) => {
                if (node == null) inputRefs.current.delete(item.value)
                else inputRefs.current.set(item.value, node)
                if (index === 0) {
                  if (typeof ref === 'function') ref(node)
                  else if (ref != null) ref.current = node
                }
              }}
              type="radio"
              name={name}
              value={item.value}
              checked={selected}
              disabled={item.disabled}
              id={index === 0 ? id : undefined}
              data-slot="segmented-control-input"
              className={slots.input()}
              onBlur={onBlur}
              onFocus={onFocus}
              aria-describedby={ariaDescribedBy}
              aria-invalid={ariaInvalid}
              onChange={() => setCurrent(item.value)}
            />
            {item.icon != null ? (
              <span data-slot="segmented-control-icon" className={slots.icon()}>
                {item.icon}
              </span>
            ) : null}
            {item.label}
          </label>
        )
      })}
      {items == null ? children : null}
    </div>
  )
}

export { SegmentedControl, segmentedControlVariants }
export type { SegmentedControlItem, SegmentedControlProps }
