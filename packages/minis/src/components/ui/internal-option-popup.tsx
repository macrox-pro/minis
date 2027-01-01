import type { FocusEvent, KeyboardEvent, ReactNode, Ref } from 'react'
import { useEffect, useMemo, useRef } from 'react'
import { defaultRangeExtractor, useVirtualizer } from '@tanstack/react-virtual'

import { defineVariants, tv } from '../../lib/cn'
import { DEFAULT_LABELS, formatCreateOptionLabel, formatDeleteOptionLabel } from '../../lib/labels'
import type { SelectOption } from '../../lib/select-options'
import type { ControlSize } from './adornment'
import { Button } from './button'
import { Cell } from './cell'
import { CheckIcon, CloseIcon, SearchIcon } from './icons'
import { IconButton } from './icon-button'
import { Input } from './input'

type OptionRenderState = {
  selected: boolean
  active: boolean
  disabled: boolean
}

type RenderOption = (option: SelectOption, state: OptionRenderState) => ReactNode

type OptionPopupLabels = {
  dialogTitle?: string
  listbox?: string
  search?: string
  searchPlaceholder?: string
  manageTitle?: string
  done?: string
  editOptions?: string
  getCreateLabel?: (query: string) => string
  getDeleteLabel?: (label: string) => string
}

const optionPopupRecipe = defineVariants({
  slots: {
    root: 'flex min-h-0 flex-col gap-space-2',
    listbox:
      'flex max-h-[min(18rem,var(--minis-floating-available-height,18rem))] min-h-0 flex-col gap-0.5 overflow-y-auto overscroll-contain outline-none',
    manage: 'flex min-h-0 flex-col gap-space-2',
    manageHeading: 'text-size-caption-1 leading-caption-1 font-weight-2 text-muted-foreground',
    manageList:
      'flex max-h-[min(18rem,var(--minis-floating-available-height,18rem))] min-h-0 flex-col gap-space-1 overflow-y-auto overscroll-contain',
    option:
      'flex min-h-control-md w-full min-w-0 cursor-pointer items-center gap-gap-control-sm rounded-control px-padding-control-sm py-2 text-start text-size-body leading-text text-foreground outline-none select-none',
    empty: 'px-padding-control-sm py-2 text-muted-foreground',
    icon: 'inline-flex shrink-0 items-center justify-center text-muted-foreground',
    content: 'flex min-w-0 flex-1 flex-col',
    label: 'block min-w-0 truncate',
    description: 'truncate text-size-caption-1 leading-caption-1 text-muted-foreground',
    check: 'inline-flex shrink-0 items-center text-primary',
  },
  variants: {
    active: {
      true: {},
      false: {},
    },
    selected: {
      true: {},
      false: {},
    },
    disabled: {
      true: { option: 'cursor-not-allowed text-muted-foreground opacity-disabled' },
      false: { option: '' },
    },
    size: {
      sm: {},
      md: {},
      lg: {},
    },
  },
  compoundVariants: [
    { active: true, disabled: false, class: { option: 'bg-secondary' } },
    { selected: true, class: { option: 'font-weight-2' } },
    { size: 'sm', class: { icon: '[&_svg]:size-icon-sm', check: '[&_svg]:size-icon-sm' } },
    { size: 'md', class: { icon: '[&_svg]:size-icon-md', check: '[&_svg]:size-icon-md' } },
    { size: 'lg', class: { icon: '[&_svg]:size-icon-lg', check: '[&_svg]:size-icon-lg' } },
  ],
  defaultVariants: { active: false, selected: false, disabled: false, size: 'md' },
})

const optionPopupVariants = tv(optionPopupRecipe)

type OptionPopupProps = {
  /** Slot prefix for every popup part, e.g. `select` or `multi-select`. */
  slot: string
  /** Stable id of the listbox, also referenced by the combobox `aria-controls`. */
  listboxId: string
  options: readonly SelectOption[]
  selected: readonly string[]
  multiple?: boolean
  searchable: boolean
  /** The inline editable combobox owns `aria-activedescendant` outside the popup. */
  externalCombobox?: boolean
  query: string
  createQuery?: string
  activeId?: string
  /** Reports whether the active row is mounted for an external combobox. */
  onMountedActiveIdChange?: (id: string | null) => void
  activeIndex?: number
  createActive?: boolean
  /** Virtualizes when omitted and the option plus Create rows exceed 50. */
  virtual?: boolean
  onQueryChange: (query: string) => void
  onActiveOptionChange: (option: SelectOption) => void
  onCreateActive: () => void
  onKeyDown: (event: KeyboardEvent<HTMLElement>, target: 'input' | 'listbox') => void
  labels?: OptionPopupLabels
  empty?: ReactNode
  renderOption?: RenderOption
  customOptions?: readonly SelectOption[]
  manageOptions?: boolean
  manageDisabled?: boolean
  manageOptionsButtonRef?: Ref<HTMLButtonElement>
  onEditOptions?: () => void
  onDeleteOption?: (option: SelectOption) => void
  onDoneManagingOptions?: () => void
  onFocusInput?: () => void
  onManageEscape?: () => void
  onTabOut?: () => void
  size?: ControlSize
  open: boolean
  onSelect: (option: SelectOption) => void
  onCreate?: () => void
  onBlur?: (event: FocusEvent<HTMLElement>) => void
}

/** Shared popup renderer for non-editable and inline editable option controls. */
function OptionPopup({
  slot,
  listboxId,
  options,
  selected,
  multiple = false,
  searchable,
  externalCombobox = false,
  query,
  createQuery,
  activeId,
  onMountedActiveIdChange,
  activeIndex = -1,
  createActive = false,
  virtual,
  onQueryChange,
  onActiveOptionChange,
  onCreateActive,
  onKeyDown,
  labels,
  empty,
  renderOption,
  customOptions = [],
  manageOptions = false,
  manageDisabled = false,
  manageOptionsButtonRef,
  onEditOptions,
  onDeleteOption,
  onDoneManagingOptions,
  onFocusInput,
  onManageEscape,
  onTabOut,
  size = 'md',
  open,
  onSelect,
  onCreate,
  onBlur,
}: OptionPopupProps) {
  const slots = optionPopupVariants({ size })
  const selectedSet = useMemo(() => new Set(selected), [selected])
  const hasPopupSearch = searchable && !externalCombobox
  const listboxRef = useRef<HTMLDivElement>(null)
  const manageListRef = useRef<HTMLDivElement>(null)
  const manageDoneRef = useRef<HTMLButtonElement>(null)
  const manageDeleteIndexRef = useRef(0)
  const createId = `${listboxId}-create`
  const customOptionCount = customOptions?.length ?? 0
  const hasCustomOptionIcon = customOptions.some((option) => option.icon != null)
  const itemCount = options.length + (createQuery == null ? 0 : 1)
  const isVirtual = virtual ?? itemCount > 50
  const activeVirtualIndex = createActive ? options.length : activeIndex
  const estimatedRowSize = 48
  const rowGap = 2
  // TanStack Virtual returns mutable instance methods; React Compiler skips this component.
  // oxlint-disable-next-line react/incompatible-library
  const virtualizer = useVirtualizer({
    count: isVirtual ? itemCount : 0,
    getScrollElement: () => listboxRef.current,
    estimateSize: () => estimatedRowSize,
    initialRect: { width: 0, height: 288 },
    overscan: 4,
    gap: rowGap,
    enabled: isVirtual,
    getItemKey: (index) =>
      index === options.length && createQuery != null ? createId : `${options[index]?.value ?? 'option'}-${index}`,
    rangeExtractor: (range) => {
      const rangeIndices = defaultRangeExtractor(range)
      if (
        !open ||
        activeVirtualIndex < 0 ||
        activeVirtualIndex >= itemCount ||
        rangeIndices.includes(activeVirtualIndex)
      ) {
        return rangeIndices
      }
      return [...rangeIndices, activeVirtualIndex].toSorted((left, right) => left - right)
    },
  })
  const measuredVirtualItems = isVirtual ? virtualizer.getVirtualItems() : []
  const virtualItems =
    isVirtual && measuredVirtualItems.length === 0 && itemCount > 0
      ? Array.from(
          new Set([
            ...Array.from({ length: Math.min(10, itemCount) }, (_, index) => index),
            ...(open && activeVirtualIndex >= 0 && activeVirtualIndex < itemCount ? [activeVirtualIndex] : []),
          ]),
        )
          .toSorted((left, right) => left - right)
          .map((index) => ({
            index,
            key:
              index === options.length && createQuery != null
                ? createId
                : `${options[index]?.value ?? 'option'}-${index}`,
            start: index * (estimatedRowSize + rowGap),
          }))
      : measuredVirtualItems

  const activeRowRef = useMemo(
    () => (element: HTMLDivElement | null) => {
      if (isVirtual) virtualizer.measureElement(element)
      onMountedActiveIdChange?.(element?.id ?? null)
    },
    [isVirtual, onMountedActiveIdChange, virtualizer],
  )

  useEffect(() => {
    if (!open || activeId == null) return
    if (isVirtual) {
      if (activeVirtualIndex >= 0) virtualizer.scrollToIndex(activeVirtualIndex, { align: 'auto', behavior: 'instant' })
      return
    }
    const listbox = listboxRef.current
    const option = listbox?.querySelector<HTMLElement>(`[id="${activeId}"]`)
    if (!listbox || !option) return
    const box = listbox.getBoundingClientRect()
    const row = option.getBoundingClientRect()
    if (row.top < box.top) {
      listbox.scrollTop = Math.max(0, listbox.scrollTop + row.top - box.top)
    } else if (row.bottom > box.bottom) {
      listbox.scrollTop = Math.max(0, listbox.scrollTop + row.bottom - box.bottom)
    }
  }, [open, activeId, activeVirtualIndex, isVirtual, virtualizer])

  useEffect(() => {
    if (!manageOptions || customOptionCount === 0) return
    const buttons = Array.from(
      manageListRef.current?.querySelectorAll<HTMLButtonElement>(`[data-slot="${slot}-delete-option"]`) ?? [],
    )
    const enabledButtons = buttons.filter((button) => !button.disabled)
    const target =
      enabledButtons.find((button) => Number(button.dataset.manageIndex) >= manageDeleteIndexRef.current) ??
      enabledButtons.at(-1) ??
      manageDoneRef.current
    target?.focus({ preventScroll: true })
  }, [customOptionCount, manageOptions, slot])

  function renderOptionRow(option: SelectOption, index: number, item?: (typeof virtualItems)[number]) {
    const isSelected = selectedSet.has(option.value)
    const isActive = activeId === `${listboxId}-option-${index}`
    const isDisabled = option.disabled === true
    return (
      <div
        key={item?.key ?? `${option.value}-${index}`}
        ref={isActive ? activeRowRef : item == null ? undefined : virtualizer.measureElement}
        data-index={item == null ? undefined : index}
        style={
          item == null
            ? undefined
            : { position: 'absolute', top: 0, left: 0, width: '100%', transform: `translateY(${item.start}px)` }
        }
        id={`${listboxId}-option-${index}`}
        data-slot={`${slot}-option`}
        data-disabled={isDisabled ? 'true' : undefined}
        role="option"
        aria-selected={isSelected}
        aria-disabled={isDisabled ? 'true' : undefined}
        aria-posinset={index + 1}
        aria-setsize={itemCount}
        className={slots.option({ active: isActive, selected: isSelected, disabled: isDisabled })}
        onMouseDown={(event) => event.preventDefault()}
        onMouseMove={() => onActiveOptionChange(option)}
        onClick={() => {
          if (!isDisabled) onSelect(option)
        }}
      >
        {renderOption ? (
          renderOption(option, { selected: isSelected, active: isActive, disabled: isDisabled })
        ) : (
          <>
            {option.icon != null ? (
              <span data-slot={`${slot}-option-icon`} aria-hidden="true" className={slots.icon()}>
                {option.icon}
              </span>
            ) : null}
            <span className={slots.content()}>
              <span data-slot={`${slot}-option-label`} className={slots.label()}>
                {option.label}
              </span>
              {option.description != null ? (
                <span data-slot={`${slot}-option-description`} className={slots.description()}>
                  {option.description}
                </span>
              ) : null}
            </span>
            {isSelected ? (
              <span data-slot={`${slot}-option-check`} aria-hidden="true" className={slots.check()}>
                <CheckIcon />
              </span>
            ) : null}
          </>
        )}
      </div>
    )
  }

  function renderCreateRow(item?: (typeof virtualItems)[number]) {
    if (createQuery == null) return null
    return (
      <div
        key={item?.key ?? createId}
        ref={createActive ? activeRowRef : item == null ? undefined : virtualizer.measureElement}
        data-index={item == null ? undefined : options.length}
        style={
          item == null
            ? undefined
            : { position: 'absolute', top: 0, left: 0, width: '100%', transform: `translateY(${item.start}px)` }
        }
        id={createId}
        data-slot={`${slot}-create-option`}
        role="option"
        aria-selected="false"
        aria-posinset={options.length + 1}
        aria-setsize={itemCount}
        className={slots.option({ active: createActive, selected: false, disabled: false })}
        onMouseDown={(event) => event.preventDefault()}
        onMouseMove={onCreateActive}
        onClick={onCreate}
      >
        {labels?.getCreateLabel?.(createQuery) ?? formatCreateOptionLabel(createQuery)}
      </div>
    )
  }

  function handleNativeTabExit() {
    onTabOut?.()
  }

  function handleManageKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onManageEscape?.()
      return
    }
    if (event.key !== 'Tab') return
    const firstDelete = Array.from(
      manageListRef.current?.querySelectorAll<HTMLButtonElement>(`[data-slot="${slot}-delete-option"]`) ?? [],
    ).find((button) => !button.disabled)
    if (event.shiftKey) {
      if (event.target !== firstDelete && !(firstDelete == null && event.target === manageDoneRef.current)) return
      event.preventDefault()
      onFocusInput?.()
      return
    }
    if (event.target === manageDoneRef.current) handleNativeTabExit()
  }

  return (
    <div id={`${listboxId}-popup`} data-slot={`${slot}-popup`} className={slots.root()} onBlur={onBlur}>
      {hasPopupSearch ? (
        <Input
          size={size}
          data-slot={`${slot}-search`}
          before={<SearchIcon />}
          type="text"
          role="combobox"
          aria-label={labels?.search ?? DEFAULT_LABELS.searchOptions}
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls={listboxId}
          aria-activedescendant={activeId}
          autoComplete="off"
          placeholder={labels?.searchPlaceholder ?? DEFAULT_LABELS.search}
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => onKeyDown(event, 'input')}
        />
      ) : null}
      {manageOptions ? (
        <div data-slot={`${slot}-manage-options`} className={slots.manage()} onKeyDown={handleManageKeyDown}>
          <p id={`${listboxId}-manage-heading`} data-slot={`${slot}-manage-heading`} className={slots.manageHeading()}>
            {labels?.manageTitle ?? DEFAULT_LABELS.manageCustomOptions}
          </p>
          <div
            ref={manageListRef}
            id={`${listboxId}-manage-list`}
            data-slot={`${slot}-manage-list`}
            role="list"
            aria-labelledby={`${listboxId}-manage-heading`}
            className={slots.manageList()}
          >
            {customOptions.map((option, index) => (
              <Cell
                key={`${option.value}-${index}`}
                data-slot={`${slot}-manage-row`}
                role="listitem"
                className="min-h-control-md min-w-0 border border-border px-padding-control-sm text-start text-size-subheadline-2 leading-subheadline-2 text-foreground"
                before={
                  hasCustomOptionIcon ? (
                    <span
                      data-slot={`${slot}-manage-icon`}
                      aria-hidden="true"
                      className="flex size-icon-md shrink-0 items-center justify-center text-muted-foreground [&_svg]:max-h-full [&_svg]:max-w-full"
                    >
                      {option.icon}
                    </span>
                  ) : undefined
                }
                subtitle={
                  option.description != null ? (
                    <span data-slot={`${slot}-manage-description`} className="block truncate">
                      {option.description}
                    </span>
                  ) : undefined
                }
                after={
                  <IconButton
                    size="sm"
                    data-slot={`${slot}-delete-option`}
                    data-manage-index={index}
                    aria-label={labels?.getDeleteLabel?.(option.label) ?? formatDeleteOptionLabel(option.label)}
                    disabled={manageDisabled || option.disabled}
                    onClick={() => {
                      manageDeleteIndexRef.current = index
                      onDeleteOption?.(option)
                    }}
                  >
                    <CloseIcon aria-hidden="true" />
                  </IconButton>
                }
              >
                <span data-slot={`${slot}-manage-label`} className={slots.label()}>
                  {option.label}
                </span>
              </Cell>
            ))}
          </div>
          <Button
            ref={manageDoneRef}
            type="button"
            data-slot={`${slot}-manage-done`}
            size="sm"
            variant="secondary"
            onClick={onDoneManagingOptions}
          >
            {labels?.done ?? DEFAULT_LABELS.done}
          </Button>
        </div>
      ) : (
        <>
          <div
            ref={listboxRef}
            id={listboxId}
            data-slot={`${slot}-listbox`}
            role="listbox"
            aria-label={labels?.listbox ?? DEFAULT_LABELS.options}
            aria-multiselectable={multiple ? 'true' : undefined}
            aria-activedescendant={hasPopupSearch || externalCombobox ? undefined : activeId}
            tabIndex={-1}
            className={slots.listbox()}
            style={
              isVirtual && itemCount > 0 ? { position: 'relative', height: virtualizer.getTotalSize() } : undefined
            }
            onKeyDown={hasPopupSearch || externalCombobox ? undefined : (event) => onKeyDown(event, 'listbox')}
          >
            {options.length === 0 && createQuery == null ? (
              <div data-slot={`${slot}-empty`} role="presentation" className={slots.empty()}>
                {empty ?? DEFAULT_LABELS.noOptions}
              </div>
            ) : null}
            {isVirtual
              ? virtualItems.map((item) =>
                  item.index < options.length
                    ? renderOptionRow(options[item.index]!, item.index, item)
                    : renderCreateRow(item),
                )
              : options.map((option, index) => renderOptionRow(option, index))}
            {!isVirtual ? renderCreateRow() : null}
          </div>
          {onEditOptions != null && customOptions.length > 0 ? (
            <div data-slot={`${slot}-popup-actions`} className="flex justify-end border-t border-border pt-space-2">
              <Button
                ref={manageOptionsButtonRef}
                type="button"
                data-slot={`${slot}-edit-options`}
                size="sm"
                variant="secondary"
                onClick={() => {
                  manageDeleteIndexRef.current = 0
                  onEditOptions?.()
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Tab') return
                  if (event.shiftKey) {
                    event.preventDefault()
                    onFocusInput?.()
                    return
                  }
                  handleNativeTabExit()
                }}
              >
                {labels?.editOptions ?? DEFAULT_LABELS.editOptions}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}

/** True when the focus target stays inside the field wrapper or the open overlay. */
function isInOptionComposite(
  target: EventTarget | null,
  trigger: HTMLElement | null,
  fieldSlot: string,
  overlay: HTMLElement | null,
): boolean {
  if (!(target instanceof Node)) return false
  const field = trigger?.closest(`[data-slot="${fieldSlot}"]`)
  return Boolean(field?.contains(target) || overlay?.contains(target))
}

export { OptionPopup, isInOptionComposite, optionPopupRecipe }
export type { OptionPopupLabels, OptionPopupProps, OptionRenderState, RenderOption }
