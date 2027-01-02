import { Children, Fragment, cloneElement, isValidElement, useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { FocusEvent, KeyboardEvent, ReactElement, ReactNode } from 'react'

import { useControllableState } from '../../lib/controllable-state'
import { ButtonGroup, buttonGroupVariants } from './button-group'
import type { ButtonGroupProps } from './button-group'
import { Toggle, ToggleGroupContext } from './toggle'
import type { ToggleProps } from './toggle'

type ToggleGroupItem = {
  key: string
  value?: string
  disabled: boolean
  selected: boolean
}

function collectToggleItems(children: ReactNode, disabled: boolean, values: readonly string[]) {
  const items: ToggleGroupItem[] = []
  const seenValues = new Set<string>()

  function visit(nodes: ReactNode) {
    Children.forEach(nodes, (child) => {
      if (!isValidElement(child)) return
      if (child.type === Fragment) {
        visit((child.props as { children?: ReactNode }).children)
        return
      }
      if (child.type !== Toggle) return

      const props = child.props as ToggleProps
      const value = props.value
      const ariaDisabled = props['aria-disabled']
      const hasValue = typeof value === 'string' && value.length > 0
      if (hasValue) {
        if (seenValues.has(value)) throw new TypeError(`ToggleGroup values must be unique; duplicate value: ${value}`)
        seenValues.add(value)
      }
      items.push({
        key: hasValue ? `value:${value}` : `missing:${items.length}`,
        value,
        disabled: disabled || Boolean(props.disabled) || ariaDisabled === true || ariaDisabled === 'true',
        selected: typeof value === 'string' && values.includes(value),
      })
    })
  }

  visit(children)
  return items
}

function cloneToggleChildren(children: ReactNode, items: ToggleGroupItem[], activeKey: string | null) {
  const nextIndex = { current: 0 }

  function clone(nodes: ReactNode): ReactNode {
    return Children.map(nodes, (child) => {
      if (!isValidElement(child)) return child
      if (child.type === Fragment) {
        const fragment = child as ReactElement<{ children?: ReactNode }>
        return cloneElement(fragment, {}, clone(fragment.props.children))
      }
      if (child.type !== Toggle) return child

      const item = items[nextIndex.current]
      nextIndex.current += 1
      if (!item) return child
      return cloneElement(
        child as ReactElement<ToggleProps>,
        {
          tabIndex: item.key === activeKey ? 0 : -1,
          'data-toggle-key': item.key,
        } as Partial<ToggleProps> & { 'data-toggle-key'?: string },
      )
    })
  }

  return clone(children)
}

function getEnabledToggles(group: HTMLDivElement) {
  return Array.from(group.querySelectorAll<HTMLButtonElement>('[data-slot="toggle"][data-toggle-key]')).filter(
    (toggle) =>
      toggle.closest('[data-slot="toggle-group"]') === group && !toggle.disabled && toggle.ariaDisabled !== 'true',
  )
}

function normalizeValues(values: readonly string[], multiple: boolean) {
  const unique = [...new Set(values)]
  return multiple ? unique : unique.slice(0, 1)
}

const toggleGroupVariants = buttonGroupVariants

type ToggleGroupProps = ButtonGroupProps & {
  multiple?: boolean
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (value: readonly string[]) => void
  disabled?: boolean
  size?: ToggleProps['size']
  variant?: ToggleProps['variant']
}

function ToggleGroup({
  multiple = false,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  size,
  variant,
  orientation,
  stretched,
  className,
  children,
  ref,
  onKeyDown,
  onFocusCapture,
  onBlurCapture,
  ...props
}: ToggleGroupProps) {
  const groupElementRef = useRef<HTMLDivElement>(null)
  const focusedItemKeyRef = useRef<string | null>(null)
  const [current, setCurrent] = useControllableState<readonly string[]>({
    value: value === undefined ? undefined : normalizeValues(value, multiple),
    defaultValue: normalizeValues(defaultValue ?? [], multiple),
    onChange: onValueChange,
  })
  const values = normalizeValues(current, multiple)
  const items = collectToggleItems(children, disabled, values)
  const [activeKey, setActiveKey] = useState<string | null>(() => {
    const initial = items.find((item) => !item.disabled && item.selected) ?? items.find((item) => !item.disabled)
    return initial?.key ?? null
  })
  const activeItem =
    items.find((item) => item.key === activeKey && !item.disabled) ??
    items.find((item) => !item.disabled && item.selected) ??
    items.find((item) => !item.disabled)
  const resolvedActiveKey = activeItem?.key ?? null

  const setGroupElement = useCallback(
    (node: HTMLDivElement | null) => {
      groupElementRef.current = node
      if (typeof ref === 'function') return ref(node)
      if (ref) ref.current = node
      return undefined
    },
    [ref],
  )

  useLayoutEffect(() => {
    const group = groupElementRef.current
    const focusedItemKey = focusedItemKeyRef.current
    if (!group || focusedItemKey == null) return

    const activeElement = group.ownerDocument.activeElement
    const focusedToggle =
      activeElement instanceof Element ? activeElement.closest<HTMLButtonElement>('[data-slot="toggle"]') : null
    const focusedToggleKey =
      focusedToggle?.closest('[data-slot="toggle-group"]') === group ? focusedToggle.dataset.toggleKey : undefined
    const focusedItem = items.find((item) => item.key === focusedItemKey && !item.disabled)
    if (
      focusedItem &&
      focusedToggleKey === focusedItemKey &&
      focusedToggle?.disabled !== true &&
      focusedToggle?.ariaDisabled !== 'true'
    ) {
      return
    }

    const nextItem = focusedItem ?? activeItem
    const nextToggle = nextItem
      ? getEnabledToggles(group).find((toggle) => toggle.dataset.toggleKey === nextItem.key)
      : undefined
    if (!nextToggle || !nextItem) {
      focusedItemKeyRef.current = null
      return
    }

    if (!focusedItem) setActiveKey(nextItem.key)
    focusedItemKeyRef.current = nextItem.key
    nextToggle.focus({ preventScroll: true })
  }, [activeItem, focusedItemKeyRef, items])

  function requestPressed(itemValue: string, pressed: boolean, itemKey?: string) {
    if (itemValue.length === 0) return
    if (itemKey) setActiveKey(itemKey)
    setCurrent((previous) => {
      const selected = normalizeValues(previous, multiple)
      const hasValue = selected.includes(itemValue)
      let next: readonly string[]
      if (multiple) {
        if (pressed === hasValue) return previous
        next = pressed ? [...selected, itemValue] : selected.filter((entry) => entry !== itemValue)
      } else {
        if (pressed === hasValue) return previous
        next = pressed ? [itemValue] : []
      }
      return next
    })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented) return

    const group = event.currentTarget
    const target =
      event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-slot="toggle"]') : null
    if (!target || target.closest('[data-slot="toggle-group"]') !== group) return

    const toggles = getEnabledToggles(group)
    const currentIndex = toggles.indexOf(target)
    if (currentIndex < 0) return

    let nextIndex: number | undefined
    if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = toggles.length - 1
    else if (orientation === 'vertical' && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      nextIndex = (currentIndex + (event.key === 'ArrowDown' ? 1 : -1) + toggles.length) % toggles.length
    } else if (
      (orientation ?? 'horizontal') === 'horizontal' &&
      (event.key === 'ArrowRight' || event.key === 'ArrowLeft')
    ) {
      const rtl = group.dir === 'rtl' || (group.dir !== 'ltr' && getComputedStyle(group).direction === 'rtl')
      const direction = (event.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1)
      nextIndex = (currentIndex + direction + toggles.length) % toggles.length
    }

    if (nextIndex === undefined) return
    event.preventDefault()
    event.stopPropagation()
    const next = toggles[nextIndex]
    if (!next) return
    setActiveKey(next.dataset.toggleKey ?? null)
    next.focus()
  }

  function handleFocusCapture(event: FocusEvent<HTMLDivElement>) {
    onFocusCapture?.(event)
    const group = event.currentTarget
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-slot="toggle"]') : null
    if (target?.closest('[data-slot="toggle-group"]') === group && target.dataset.toggleKey) {
      focusedItemKeyRef.current = target.dataset.toggleKey
      setActiveKey(target.dataset.toggleKey)
    }
  }

  function handleBlurCapture(event: FocusEvent<HTMLDivElement>) {
    onBlurCapture?.(event)
    if (event.defaultPrevented) return

    const nextTarget = event.relatedTarget
    if (nextTarget instanceof Node) {
      const nextToggle = nextTarget instanceof Element ? nextTarget.closest('[data-slot="toggle"]') : null
      if (nextToggle?.closest('[data-slot="toggle-group"]') === event.currentTarget) return
      focusedItemKeyRef.current = null
      return
    }

    const group = event.currentTarget
    queueMicrotask(() => {
      if (groupElementRef.current !== group) return
      const activeElement = group.ownerDocument.activeElement
      const activeToggle = activeElement instanceof Element ? activeElement.closest('[data-slot="toggle"]') : null
      if (activeToggle?.closest('[data-slot="toggle-group"]') !== group) focusedItemKeyRef.current = null
    })
  }

  return (
    <ToggleGroupContext.Provider value={{ disabled, size, variant, values, requestPressed }}>
      <ButtonGroup
        {...props}
        ref={setGroupElement}
        orientation={orientation}
        stretched={stretched}
        className={className}
        data-slot="toggle-group"
        onKeyDown={handleKeyDown}
        onFocusCapture={handleFocusCapture}
        onBlurCapture={handleBlurCapture}
      >
        {cloneToggleChildren(children, items, resolvedActiveKey)}
      </ButtonGroup>
    </ToggleGroupContext.Provider>
  )
}

export { ToggleGroup, toggleGroupVariants }
export type { ToggleGroupProps }
