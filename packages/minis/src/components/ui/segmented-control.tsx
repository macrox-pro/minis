import { useMergeRefs } from '@floating-ui/react'
import type { ComponentProps, KeyboardEvent, ReactNode, Ref } from 'react'
import { useCallback, useRef } from 'react'

import { useSelectionIndicator } from '../../hooks/use-selection-indicator'
import { defineVariants, tv } from '../../lib/cn'
import { useFieldControl, useFieldGroup } from './field-context'
import { useSelection } from '../../lib/use-selection'

const segmentedControlVariants = tv({
  base: 'relative isolate inline-flex gap-space-2 rounded-control bg-secondary p-space-1',
})

const segmentVariants = tv({
  base: 'relative z-10 inline-flex cursor-pointer items-center gap-space-2 rounded-control px-space-3 py-space-1 text-size-subheadline-1 leading-subheadline-1 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-disabled has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring [&_svg]:size-icon-sm',
  variants: {
    selected: {
      true: 'text-foreground',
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
 * the group submits under one `name`. Use `Controller` for form state. `id` and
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
  /** Selection indicator motion: omitted/`true` (220ms), `false`/0 instant, or `{ duration, easing }`. */
  animation?: boolean | { duration?: number; easing?: string }
}

/** The kit segmented control: one native radio per segment. */
function SegmentedControl(controlProps: SegmentedControlProps) {
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    animation,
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
  } = useFieldControl(controlProps)
  const labelledBy = useFieldGroup(props)
  const selection = useSelection({ items: items ?? [], value, defaultValue, onChange: onValueChange })
  const rootRef = useRef<HTMLDivElement>(null)
  const indicator = useSelectionIndicator({
    containerRef: rootRef,
    values: items?.map((item) => item.value) ?? [],
    selected: selection.selected,
    animation,
  })
  const slots = segmentedControlSlotVariants()
  // `tabIndex` attributes are only added when the selected radio is not an
  // enabled item; otherwise the DOM keeps the native radio tab behavior.
  const mismatched = selection.tabStop !== selection.selected

  const { register } = selection
  const firstValue = items?.[0]?.value
  const registerFirst = useCallback(
    (node: HTMLInputElement | null) => {
      if (firstValue !== undefined) register(firstValue, node)
    },
    [firstValue, register],
  )
  const firstRef = useMergeRefs([registerFirst, ref])

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (event.key === 'ArrowDown') selection.onKeyDown(event, 'ArrowRight')
    else if (event.key === 'ArrowUp') selection.onKeyDown(event, 'ArrowLeft')
    else selection.onKeyDown(event)
  }

  return (
    <div
      ref={rootRef}
      role="radiogroup"
      data-slot="segmented-control"
      className={segmentedControlVariants({ className })}
      {...props}
      aria-labelledby={labelledBy}
      onKeyDown={handleKeyDown}
    >
      {items != null ? (
        <span
          data-slot="segmented-control-indicator"
          aria-hidden="true"
          data-ready={indicator.ready ? 'true' : 'false'}
          className="minis-motion-indicator pointer-events-none absolute start-0 top-0 z-0 rounded-control bg-background"
          style={indicator.style}
        />
      ) : null}
      {items?.map((item, index) => {
        const selected = item.value === selection.selected
        return (
          <label
            key={item.value}
            ref={(node) => indicator.registerItem(item.value, node)}
            data-slot="segmented-control-item"
            className={segmentVariants({ selected })}
          >
            <input
              ref={index === 0 ? firstRef : (node) => register(item.value, node)}
              type="radio"
              name={name}
              value={item.value}
              checked={selected}
              disabled={item.disabled}
              id={index === 0 ? id : undefined}
              tabIndex={mismatched ? (item.value === selection.tabStop ? 0 : -1) : undefined}
              data-slot="segmented-control-input"
              className={slots.input()}
              onBlur={onBlur}
              onFocus={onFocus}
              aria-describedby={ariaDescribedBy}
              aria-invalid={ariaInvalid}
              onChange={() => selection.setCurrent(item.value)}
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
