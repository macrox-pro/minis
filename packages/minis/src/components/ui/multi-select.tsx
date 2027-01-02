import { useMergeRefs } from '@floating-ui/react'
import type {
  ChangeEvent,
  ComponentProps,
  FocusEvent,
  FocusEventHandler,
  KeyboardEvent,
  KeyboardEventHandler,
  MouseEvent,
  MouseEventHandler,
  ReactNode,
  Ref,
} from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { useFieldPopup } from '../../hooks/use-field-popup'
import { useEditableOptions } from '../../hooks/use-editable-options'
import { useOptionPopup } from '../../hooks/use-option-popup'
import { cn, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { DEFAULT_LABELS, formatMultiSelectSummaryLabel, formatRemoveLabel } from '../../lib/labels'
import {
  findSelectOptionMatch,
  normalizeCreatedSelectOption,
  removeSelectValue,
  uniqueSelectValues,
} from '../../lib/select-options'
import type { SelectOption } from '../../lib/select-options'
import { Adorned, adornedPad } from './adornment'
import { fieldBase } from './control'
import { FieldPopup } from './field-popup'
import { useFieldControl } from './field-context'
import { IconButton } from './icon-button'
import { ChevronDownIcon, CloseIcon } from './icons'
import { quietIconButtonVariants } from './internal-icon-button'
import { isInOptionComposite, OptionPopup } from './internal-option-popup'
import type { OptionPopupLabels } from './internal-option-popup'
import { Input } from './input'
import { Tag } from './tag'

const multiSelectVariants = tv({
  base: cn(
    fieldBase,
    'flex flex-wrap items-center gap-space-1 py-0.5 text-start focus-within:ring-2 focus-within:ring-ring',
  ),
  variants: {
    chipsPlacement: {
      inline: '',
      below: 'flex-nowrap',
    },
    size: {
      sm: 'min-h-control-sm px-padding-control-sm',
      md: 'min-h-control-md px-padding-control-md',
      lg: 'min-h-control-lg px-padding-control-lg',
    },
    disabled: {
      true: 'opacity-disabled',
      false: '',
    },
  },
  defaultVariants: { chipsPlacement: 'inline', size: 'md', disabled: false },
})

const multiSelectEndVariants = tv({
  base: '',
  variants: {
    size: {
      sm: '',
      md: '',
      lg: '',
    },
    end: {
      chevron: '',
      after: '',
      clear: '',
      clearAfter: '',
    },
  },
  compoundVariants: [
    {
      size: 'sm',
      end: 'chevron',
      class: 'pe-[calc(var(--minis-padding-control-sm)+var(--minis-size-icon-sm)+var(--minis-gap-control-sm))]',
    },
    {
      size: 'md',
      end: 'chevron',
      class: 'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
    },
    {
      size: 'lg',
      end: 'chevron',
      class: 'pe-[calc(var(--minis-padding-control-lg)+var(--minis-size-icon-lg)+var(--minis-gap-control-lg))]',
    },
    {
      size: 'sm',
      end: 'after',
      class:
        'pe-[calc(var(--minis-padding-control-sm)+var(--minis-size-icon-sm)+var(--minis-size-icon-sm)+var(--minis-gap-control-sm)+var(--minis-gap-control-sm))]',
    },
    {
      size: 'md',
      end: 'after',
      class:
        'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md)+var(--minis-gap-control-md))]',
    },
    {
      size: 'lg',
      end: 'after',
      class:
        'pe-[calc(var(--minis-padding-control-lg)+var(--minis-size-icon-lg)+var(--minis-size-icon-lg)+var(--minis-gap-control-lg)+var(--minis-gap-control-lg))]',
    },
    {
      size: 'sm',
      end: 'clear',
      class:
        'pe-[calc(var(--minis-padding-control-sm)+var(--minis-size-control-sm)+var(--minis-size-icon-sm)+var(--minis-gap-control-sm)+var(--minis-gap-control-sm))]',
    },
    {
      size: 'md',
      end: 'clear',
      class:
        'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-control-sm)+var(--minis-size-icon-md)+var(--minis-gap-control-md)+var(--minis-gap-control-md))]',
    },
    {
      size: 'lg',
      end: 'clear',
      class:
        'pe-[calc(var(--minis-padding-control-lg)+var(--minis-size-control-sm)+var(--minis-size-icon-lg)+var(--minis-gap-control-lg)+var(--minis-gap-control-lg))]',
    },
    {
      size: 'sm',
      end: 'clearAfter',
      class:
        'pe-[calc(var(--minis-padding-control-sm)+var(--minis-size-icon-sm)+var(--minis-size-control-sm)+var(--minis-size-icon-sm)+var(--minis-gap-control-sm)+var(--minis-gap-control-sm)+var(--minis-gap-control-sm))]',
    },
    {
      size: 'md',
      end: 'clearAfter',
      class:
        'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-size-control-sm)+var(--minis-size-icon-md)+var(--minis-gap-control-md)+var(--minis-gap-control-md)+var(--minis-gap-control-md))]',
    },
    {
      size: 'lg',
      end: 'clearAfter',
      class:
        'pe-[calc(var(--minis-padding-control-lg)+var(--minis-size-icon-lg)+var(--minis-size-control-sm)+var(--minis-size-icon-lg)+var(--minis-gap-control-lg)+var(--minis-gap-control-lg)+var(--minis-gap-control-lg))]',
    },
  ],
  defaultVariants: { size: 'md', end: 'chevron' },
})

const multiSelectAfterVariants = tv({
  base: 'inline-flex items-center',
  variants: {
    size: {
      sm: 'gap-gap-control-sm',
      md: 'gap-gap-control-md',
      lg: 'gap-gap-control-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

const multiSelectTriggerVariants = tv({
  base: 'pointer-events-auto absolute -inset-px flex min-w-0 items-center border-0 bg-transparent py-0 text-start text-size-body leading-text text-foreground outline-none disabled:cursor-not-allowed',
  variants: {
    size: {
      sm: 'px-padding-control-sm',
      md: 'px-padding-control-md',
      lg: 'px-padding-control-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

const multiSelectEditableInputVariants = tv({
  base: 'min-h-0 w-full min-w-0 flex-1 border-0 bg-transparent px-0 py-0 text-size-body leading-text text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-0 disabled:cursor-not-allowed',
})

type MultiSelectCommonProps = Omit<
  ComponentProps<'div'>,
  'value' | 'defaultValue' | 'onChange' | 'children' | 'ref' | 'onClick' | 'onBlur' | 'onFocus' | 'onKeyDown'
> & {
  /** Options rendered in the popup and resolved for chips and labels. */
  options: SelectOption[]
  /** Selected values in selection order. Omit to stay uncontrolled. */
  value?: string[]
  /** Initial selected values when uncontrolled. */
  defaultValue?: string[]
  /** Called with the next selected values in order. */
  onValueChange?: (value: string[]) => void
  /** Placeholder shown while no value is selected. */
  placeholder?: string
  /** Places selected chips inside the field or in a wrapping row below it. */
  chipsPlacement?: 'inline' | 'below'
  /** Shared field size; defaults to `md`. */
  size?: 'sm' | 'md' | 'lg'
  /** Content rendered inside the leading padding edge. */
  before?: ReactNode
  /** Content rendered inside the trailing padding edge before the clear button and chevron. */
  after?: ReactNode
  /** Disables the trigger, chips, clear and hidden form inputs. */
  disabled?: boolean
  /** Form field name for one hidden input per selected value; omitted while disabled. */
  name?: string
  /** Controlled popup open state. */
  open?: boolean
  /** Initial popup open state when uncontrolled. */
  defaultOpen?: boolean
  /** Called when the popup requests opening or closing. */
  onOpenChange?: (open: boolean) => void
  /** Typeahead buffer reset in milliseconds; zero makes each key a fresh search. */
  typeaheadDelay?: number
  /** Per-surface enter and exit durations in milliseconds. */
  motion?: { enter?: number; exit?: number }
  /** Virtualizes filtered popup rows above 50 items by default. Set false to render all rows. */
  virtual?: boolean
  /** Custom option filter; receives the raw query and replaces the label substring match. */
  filterOption?: (option: SelectOption, query: string) => boolean
  /** Controlled search query. */
  searchValue?: string
  /** Called with the next search query. */
  onSearchChange?: (value: string) => void
  /** Content shown when the filtered option list is empty. Defaults to `"No options"`. */
  empty?: ReactNode
  /** Per-control popup, search, management, create/delete, clear-selection, and chip-removal labels. */
  labels?: OptionPopupLabels & {
    clearSelection?: string
    getRemoveLabel?: (label: string) => string
  }
  /** Shows a clear button named `Clear selection` while values are selected and enabled. */
  clearable?: boolean
  /** Replaces the default option row content. */
  renderOption?: (option: SelectOption, state: { selected: boolean; active: boolean; disabled: boolean }) => ReactNode
  /** Replaces the default chip content. */
  renderValue?: (option: SelectOption) => ReactNode
  /** Enables the inline input-combobox with explicit Create and custom-option Manage actions. */
  editable?: false
  /** Controlled option editing; called with the next array after a create or removal. */
  onOptionsChange?: (options: SelectOption[]) => void
}

type MultiSelectButtonProps = Omit<
  ComponentProps<'button'>,
  'value' | 'defaultValue' | 'size' | 'type' | 'children' | 'ref'
> &
  Omit<MultiSelectCommonProps, 'editable'> & {
    editable?: false
    /** Shows the search input in the popup. Defaults to `true`. */
    searchable?: boolean
    /** Replaces the default below-field selected-count summary. */
    renderSummary?: (count: number) => ReactNode
    createOption?: never
    /** The non-editable button ref. */
    ref?: Ref<HTMLButtonElement>
  }

type MultiSelectEditableProps = Omit<
  ComponentProps<'input'>,
  'value' | 'defaultValue' | 'size' | 'type' | 'children' | 'ref' | 'name' | 'required' | 'pattern'
> &
  Omit<MultiSelectCommonProps, 'editable'> & {
    editable: true
    /** Inline editable MultiSelect is searchable by definition. */
    searchable?: true
    renderSummary?: never
    /** Builds an option after explicit Create activation; the stored option is always marked custom. Defaults to the trimmed input for value and label. */
    createOption?: (input: string) => Omit<SelectOption, 'disabled'>
    /** The editable input ref. */
    ref?: Ref<HTMLInputElement>
  }

type MultiSelectProps = MultiSelectButtonProps | MultiSelectEditableProps

/**
 * The custom multiple select of the Forms group: a field and removable `Tag`
 * chips, sharing the listbox popup core with
 * `Select`. Selection toggles keep the popup open and emit a deduplicated
 * `string[]` in selection order. Chips remove their value with real remove
 * buttons (never nested in the trigger); `clearable` adds a clear-all button;
 * Backspace on an empty search removes the last chip. Unknown selected values
 * stay as removable raw chips. `chipsPlacement` controls whether chips sit
 * inside the field or wrap below it.
 */
function MultiSelect(controlProps: MultiSelectProps) {
  const {
    options,
    value,
    defaultValue,
    onValueChange,
    placeholder,
    chipsPlacement = 'inline',
    size = 'md',
    before,
    after,
    disabled = false,
    name,
    open,
    defaultOpen,
    onOpenChange,
    typeaheadDelay,
    motion,
    searchable = true,
    filterOption,
    virtual,
    searchValue,
    onSearchChange,
    empty,
    labels,
    clearable = false,
    renderOption,
    renderValue,
    renderSummary,
    editable = false,
    createOption,
    onOptionsChange,
    className,
    id,
    ref,
    onClick,
    onBlur,
    onFocus,
    onChange,
    onKeyDown,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    ...nativeProps
  } = useFieldControl(controlProps)
  const isEditable = editable
  const [rawSelected, setSelected] = useControllableState<string[]>({
    value,
    defaultValue: defaultValue ?? [],
    onChange: onValueChange,
  })
  const selected = uniqueSelectValues(rawSelected)
  const [internalQuery, setInternalQuery] = useState('')
  const [mountedActiveId, setMountedActiveId] = useState<string | null>(null)
  const query = searchValue ?? internalQuery
  const searchablePopup = !isEditable && searchable
  const { overlayId, isOpen, setIsOpen, wide, overlayRef } = useFieldPopup({
    open,
    defaultOpen,
    onOpenChange,
    focusSelector: searchablePopup ? '[data-slot="multi-select-search"]' : '[data-slot="multi-select-listbox"]',
    focusOnOpen: !isEditable,
  })
  const listboxId = `${overlayId}-listbox`
  const buttonRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const clearButtonRef = useRef<HTMLButtonElement>(null)
  const lastBelowChipRemoveRef = useRef<HTMLButtonElement>(null)
  const manageOptionsButtonRef = useRef<HTMLButtonElement>(null)
  const suppressTabRestoreFocusRef = useRef(false)
  const restoringActionFocusRef = useRef(false)
  const tabOutBlurReportedRef = useRef(false)
  const mergedButtonRef = useMergeRefs([buttonRef, ref as Ref<HTMLButtonElement> | undefined])
  const mergedInputRef = useMergeRefs([inputRef, ref as Ref<HTMLInputElement> | undefined])
  const { availableOptions, addOption, removeOption } = useEditableOptions({ options, onOptionsChange })
  const optionByValue = useMemo(() => {
    const byValue = new Map<string, SelectOption>()
    for (const option of availableOptions) {
      if (!byValue.has(option.value)) byValue.set(option.value, option)
    }
    return byValue
  }, [availableOptions])
  const customOptions = useMemo(() => availableOptions.filter((option) => option.custom === true), [availableOptions])
  const [manageOptions, setManageOptions] = useState(false)
  const manageOptionsOpen = isEditable && isOpen && manageOptions && customOptions.length > 0
  const showManageOptions = isEditable && isOpen && customOptions.length > 0 && !manageOptionsOpen && !disabled
  const openRequest = useRef(isOpen)

  useEffect(() => {
    openRequest.current = isOpen
    if (isOpen) {
      suppressTabRestoreFocusRef.current = false
      overlayRef.current?.removeAttribute('inert')
    }
  }, [isOpen, overlayRef])

  useEffect(
    () => () => {
      overlayRef.current?.removeAttribute('inert')
    },
    [overlayRef],
  )

  useEffect(() => {
    if (!manageOptions || !isOpen || customOptions.length > 0) return
    inputRef.current?.focus({ preventScroll: true })
  }, [customOptions.length, isOpen, manageOptions])

  function handleQueryChange(next: string) {
    if (searchValue === undefined) setInternalQuery(next)
    onSearchChange?.(next)
  }

  function requestOpen(next: boolean, forceRequest = false) {
    if (next && suppressTabRestoreFocusRef.current) {
      if (!forceRequest) return
      suppressTabRestoreFocusRef.current = false
    }
    if (next) overlayRef.current?.removeAttribute('inert')
    if (openRequest.current === next && !forceRequest) return
    if (next) tabOutBlurReportedRef.current = false
    openRequest.current = next
    if (!next) setManageOptions(false)
    if (!next) handleQueryChange('')
    setIsOpen(next)
  }

  function focusControl() {
    const control = isEditable ? inputRef.current : buttonRef.current
    if (control == null) return
    restoringActionFocusRef.current = true
    try {
      control.focus({ preventScroll: true })
    } finally {
      restoringActionFocusRef.current = false
    }
  }

  function handleSelectOption(option: SelectOption) {
    if (disabled || option.disabled) return
    if (selected.includes(option.value)) setSelected(removeSelectValue(selected, option.value))
    else setSelected([...selected, option.value])
  }

  function handleCreateOption(input: string) {
    const trimmed = input.trim()
    if (trimmed === '') return
    const queryMatch = findSelectOptionMatch(availableOptions, trimmed)
    if (queryMatch) {
      if (!queryMatch.disabled) {
        handleSelectOption(queryMatch)
        handleQueryChange('')
      }
      return
    }
    const created =
      typeof createOption === 'function'
        ? normalizeCreatedSelectOption(createOption(trimmed))
        : { value: trimmed, label: trimmed, custom: true }
    const collision = findSelectOptionMatch(availableOptions, created.value, created.label)
    if (collision) {
      if (!collision.disabled) {
        handleSelectOption(collision)
        handleQueryChange('')
      }
      return
    }
    addOption(created)
    if (!selected.includes(created.value)) setSelected([...selected, created.value])
    handleQueryChange('')
    inputRef.current?.focus({ preventScroll: true })
  }

  function handleDeleteOption(option: SelectOption) {
    if (!isEditable || disabled || option.disabled || !option.custom) return
    removeOption(option.value)
    if (selected.includes(option.value)) setSelected(removeSelectValue(selected, option.value))
    if (customOptions.length === 1) {
      setManageOptions(false)
      inputRef.current?.focus({ preventScroll: true })
    }
  }

  function handleRemoveChip(chipValue: string) {
    if (disabled || optionByValue.get(chipValue)?.disabled) return
    setSelected(removeSelectValue(selected, chipValue))
    focusControl()
  }

  function handleClear() {
    if (disabled || selected.length === 0) return
    const retained = selected.filter((selectedValue) => optionByValue.get(selectedValue)?.disabled)
    if (retained.length === selected.length) return
    setSelected(retained)
    focusControl()
  }

  function handleEmptyBackspace() {
    if (disabled) return
    const last = selected.at(-1)
    if (last === undefined || optionByValue.get(last)?.disabled) return
    setSelected(removeSelectValue(selected, last))
  }

  function handleCompositeBlur(event: FocusEvent<HTMLElement>) {
    if (
      isInOptionComposite(
        event.relatedTarget,
        isEditable ? inputRef.current : buttonRef.current,
        'multi-select-composite',
        overlayRef.current,
      )
    ) {
      return
    }
    if (tabOutBlurReportedRef.current) return
    if (suppressTabRestoreFocusRef.current) {
      tabOutBlurReportedRef.current = true
      suppressTabRestoreFocusRef.current = false
    }
    requestOpen(false)
    if (isEditable) (onBlur as FocusEventHandler<HTMLInputElement> | undefined)?.(event as FocusEvent<HTMLInputElement>)
    else (onBlur as FocusEventHandler<HTMLButtonElement> | undefined)?.(event as FocusEvent<HTMLButtonElement>)
  }

  function handlePopupBlur(event: FocusEvent<HTMLElement>) {
    if (overlayRef.current?.contains(event.relatedTarget as Node | null)) return
    if (
      isInOptionComposite(event.relatedTarget, inputRef.current, 'multi-select-composite', null) ||
      isInOptionComposite(event.relatedTarget, buttonRef.current, 'multi-select-composite', null)
    ) {
      if (event.relatedTarget !== inputRef.current && event.relatedTarget !== buttonRef.current) requestOpen(false)
      return
    }
    event.stopPropagation()
    handleCompositeBlur(event)
  }

  function handleTabOut() {
    suppressTabRestoreFocusRef.current = true
    tabOutBlurReportedRef.current = false
    const belowChip = chipsPlacement === 'below' ? lastBelowChipRemoveRef.current : null
    const clearButton = clearButtonRef.current
    const tail =
      (belowChip && !belowChip.disabled ? belowChip : null) ??
      (clearButton && !clearButton.disabled ? clearButton : null) ??
      inputRef.current
    tail?.focus({ preventScroll: true })
    overlayRef.current?.setAttribute('inert', '')
    requestOpen(false)
  }

  function handleButtonClick(event: MouseEvent<HTMLButtonElement>) {
    ;(onClick as MouseEventHandler<HTMLButtonElement> | undefined)?.(event)
    if (event.defaultPrevented || disabled) return
    if (!isOpen) buttonRef.current?.focus({ preventScroll: true })
    if (!wide) requestOpen(!isOpen)
  }

  function beginEditing() {
    if (!disabled && !isOpen) requestOpen(true)
  }

  function isFieldActivation(event: MouseEvent<HTMLElement>) {
    return !disabled && !event.defaultPrevented && event.button === 0 && event.target === event.currentTarget
  }

  function handleFieldMouseDown(event: MouseEvent<HTMLDivElement>) {
    if (!isFieldActivation(event)) return
    event.preventDefault()
  }

  function handleFieldClick(event: MouseEvent<HTMLDivElement>) {
    if (!isFieldActivation(event)) return
    suppressTabRestoreFocusRef.current = false
    const input = inputRef.current
    if (input == null) return
    if (document.activeElement === input) {
      beginEditing()
      return
    }
    input.focus({ preventScroll: true })
  }

  function handleInputClick(event: MouseEvent<HTMLInputElement>) {
    ;(onClick as MouseEventHandler<HTMLInputElement> | undefined)?.(event)
    if (!event.defaultPrevented) {
      suppressTabRestoreFocusRef.current = false
      beginEditing()
    }
  }

  function handleInputFocus(event: FocusEvent<HTMLInputElement>) {
    ;(onFocus as FocusEventHandler<HTMLInputElement> | undefined)?.(event)
    if (suppressTabRestoreFocusRef.current) {
      suppressTabRestoreFocusRef.current = false
      return
    }
    if (restoringActionFocusRef.current) return
    beginEditing()
  }

  const popupState = useOptionPopup({
    listboxId,
    options: availableOptions,
    selected,
    query,
    filterOption,
    open: isOpen,
    searchable: isEditable || searchablePopup,
    multiple: true,
    typeaheadDelay,
    onSelect: handleSelectOption,
    onCreate: isEditable ? handleCreateOption : undefined,
    onEmptyBackspace: handleEmptyBackspace,
  })

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    ;(onKeyDown as KeyboardEventHandler<HTMLInputElement> | undefined)?.(event)
    if (event.defaultPrevented) return
    if (event.key === 'Tab' && !event.shiftKey && showManageOptions) {
      const belowHasTabStops =
        chipsPlacement === 'below' &&
        (showClear || selected.some((selectedValue) => !optionByValue.get(selectedValue)?.disabled))
      if (!belowHasTabStops) {
        event.preventDefault()
        manageOptionsButtonRef.current?.focus({ preventScroll: true })
        return
      }
    }
    if (!isOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) beginEditing()
    popupState.onKeyDown(event, 'input')
  }

  function handleBelowActionKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== 'Tab' || event.shiftKey || !showManageOptions) return
    if (event.currentTarget === clearButtonRef.current && lastBelowChipRemoveRef.current) return
    if (event.currentTarget !== lastBelowChipRemoveRef.current && event.currentTarget !== clearButtonRef.current) return
    event.preventDefault()
    manageOptionsButtonRef.current?.focus({ preventScroll: true })
  }

  const showClear =
    clearable && selected.some((selectedValue) => !optionByValue.get(selectedValue)?.disabled) && !disabled
  const lastEnabledBelowChipValue =
    chipsPlacement === 'below'
      ? selected.toReversed().find((selectedValue) => optionByValue.get(selectedValue)?.disabled !== true)
      : undefined
  const end = showClear ? (after != null ? 'clearAfter' : 'clear') : after != null ? 'after' : 'chevron'
  const chipSize = size === 'lg' ? 'md' : 'sm'
  const endClassName = multiSelectEndVariants({ size, end })

  const chips = selected.map((chipValue) => {
    const option = optionByValue.get(chipValue)
    const label = option?.label ?? chipValue
    const content = option != null && renderValue != null ? renderValue(option) : label
    return (
      <Tag
        key={chipValue}
        data-slot="multi-select-chip"
        size={chipSize}
        className="max-w-full min-w-0 gap-space-2"
        before={
          option?.icon != null ? (
            <span data-slot="multi-select-chip-icon" aria-hidden="true" className="inline-flex shrink-0 items-center">
              {option.icon}
            </span>
          ) : undefined
        }
      >
        <span data-slot="multi-select-chip-label" className="min-w-0 truncate">
          {content}
        </span>
        <IconButton
          type="button"
          size="sm"
          data-slot="multi-select-remove"
          aria-label={labels?.getRemoveLabel?.(label) ?? formatRemoveLabel(label)}
          ref={chipValue === lastEnabledBelowChipValue ? lastBelowChipRemoveRef : undefined}
          disabled={disabled || option?.disabled}
          className={cn(quietIconButtonVariants(), 'pointer-events-auto relative z-10 -ms-space-1 -me-space-2')}
          onClick={() => handleRemoveChip(chipValue)}
          onKeyDown={chipsPlacement === 'below' ? handleBelowActionKeyDown : undefined}
        >
          <CloseIcon aria-hidden="true" />
        </IconButton>
      </Tag>
    )
  })

  const trigger = (
    <button
      ref={mergedButtonRef}
      type="button"
      data-slot="multi-select"
      id={id}
      disabled={disabled}
      aria-haspopup="listbox"
      aria-expanded={isOpen}
      aria-controls={listboxId}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      aria-invalid={ariaInvalid}
      className={cn(
        multiSelectTriggerVariants({ size }),
        adornedPad(size, before != null, false),
        multiSelectEndVariants({ size, end }),
      )}
      onChange={onChange as ComponentProps<'button'>['onChange']}
      onFocus={onFocus as ComponentProps<'button'>['onFocus']}
      onKeyDown={onKeyDown as ComponentProps<'button'>['onKeyDown']}
      onClick={handleButtonClick}
    >
      {selected.length === 0 && placeholder != null ? (
        <span data-slot="multi-select-placeholder" className="truncate text-muted-foreground">
          {placeholder}
        </span>
      ) : chipsPlacement === 'below' && selected.length > 0 ? (
        <span data-slot="multi-select-summary" className="truncate">
          {renderSummary?.(selected.length) ?? formatMultiSelectSummaryLabel(selected.length)}
        </span>
      ) : null}
    </button>
  )

  const inputTrigger = (
    <Input
      {...(nativeProps as ComponentProps<'input'>)}
      ref={mergedInputRef}
      type="text"
      data-slot="multi-select-input"
      id={id}
      size={size}
      disabled={disabled}
      placeholder={chipsPlacement === 'below' || selected.length === 0 ? placeholder : undefined}
      role="combobox"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      aria-invalid={ariaInvalid}
      aria-autocomplete="list"
      aria-haspopup="listbox"
      aria-expanded={isOpen && !manageOptionsOpen}
      aria-controls={isOpen && !manageOptionsOpen ? listboxId : undefined}
      aria-activedescendant={
        isOpen && !manageOptionsOpen && mountedActiveId === popupState.activeId ? popupState.activeId : undefined
      }
      className={multiSelectEditableInputVariants()}
      value={query}
      onClick={handleInputClick}
      onFocus={handleInputFocus}
      onChange={(event: ChangeEvent<HTMLInputElement>) => {
        handleQueryChange(event.target.value)
        if (!isOpen) requestOpen(true, true)
        ;(onChange as ComponentProps<'input'>['onChange'])?.(event)
      }}
      onKeyDown={handleInputKeyDown}
    />
  )

  const afterNode = (
    <span className={multiSelectAfterVariants({ size })}>
      {after}
      {showClear ? (
        <IconButton
          ref={clearButtonRef}
          type="button"
          size="sm"
          data-slot="multi-select-clear"
          aria-label={labels?.clearSelection ?? DEFAULT_LABELS.clearSelection}
          className={quietIconButtonVariants()}
          onClick={handleClear}
          onKeyDown={chipsPlacement === 'below' ? handleBelowActionKeyDown : undefined}
        >
          <CloseIcon aria-hidden="true" />
        </IconButton>
      ) : null}
      <ChevronDownIcon />
    </span>
  )

  const fieldProps = isEditable
    ? { onMouseDown: handleFieldMouseDown, onClick: handleFieldClick }
    : (nativeProps as ComponentProps<'div'>)
  const popup = (
    <OptionPopup
      slot="multi-select"
      listboxId={listboxId}
      options={popupState.visibleOptions}
      selected={selected}
      multiple
      searchable={searchablePopup}
      externalCombobox={isEditable}
      query={query}
      createQuery={popupState.createQuery}
      activeId={popupState.activeId}
      onMountedActiveIdChange={isEditable ? setMountedActiveId : undefined}
      activeIndex={popupState.activeIndex}
      createActive={popupState.createActive}
      virtual={virtual}
      onQueryChange={handleQueryChange}
      onActiveOptionChange={popupState.setActiveOption}
      onCreateActive={popupState.setCreateActive}
      onKeyDown={popupState.onKeyDown}
      labels={labels}
      empty={empty}
      renderOption={renderOption}
      size={size}
      open={isOpen}
      onSelect={handleSelectOption}
      onCreate={isEditable ? () => handleCreateOption(popupState.createQuery ?? '') : undefined}
      customOptions={customOptions}
      manageOptions={manageOptionsOpen}
      manageDisabled={disabled}
      manageOptionsButtonRef={manageOptionsButtonRef}
      onEditOptions={showManageOptions ? () => setManageOptions(true) : undefined}
      onDeleteOption={handleDeleteOption}
      onDoneManagingOptions={() => {
        setManageOptions(false)
        inputRef.current?.focus({ preventScroll: true })
      }}
      onFocusInput={() => {
        setManageOptions(false)
        inputRef.current?.focus({ preventScroll: true })
      }}
      onManageEscape={() => {
        requestOpen(false)
        inputRef.current?.focus({ preventScroll: true })
      }}
      onTabOut={handleTabOut}
      onBlur={handlePopupBlur}
    />
  )
  const overlay = (
    <FieldPopup
      wide={wide}
      presentation={isEditable ? 'anchored' : 'responsive'}
      open={isOpen}
      onOpenChange={requestOpen}
      overlayId={overlayId}
      overlayRef={overlayRef}
      label={labels?.dialogTitle ?? DEFAULT_LABELS.selectOptions}
      trigger={isEditable ? inputTrigger : trigger}
      matchTriggerWidth
      ignoreOutsidePress={(target) =>
        isInOptionComposite(
          target,
          isEditable ? inputRef.current : buttonRef.current,
          'multi-select-composite',
          overlayRef.current,
        )
      }
      className="w-[min(20rem,calc(100vw-1rem))] p-space-2"
      motion={motion}
    >
      {popup}
    </FieldPopup>
  )
  const valuesClassName = cn(
    'pointer-events-none flex min-w-0 flex-1 flex-wrap items-center gap-space-1 self-stretch',
    chipsPlacement === 'below' && 'w-full flex-nowrap',
    isEditable &&
      chipsPlacement === 'inline' &&
      '[&>[data-slot=input-field]]:pointer-events-auto [&>[data-slot=input-field]]:inline-flex [&>[data-slot=input-field]]:w-auto [&>[data-slot=input-field]]:min-w-[3ch] [&>[data-slot=input-field]]:flex-1',
    isEditable &&
      chipsPlacement === 'below' &&
      '[&>[data-slot=input-field]]:pointer-events-auto [&>[data-slot=input-field]]:inline-flex [&>[data-slot=input-field]]:w-full [&>[data-slot=input-field]]:min-w-0 [&>[data-slot=input-field]]:flex-1',
  )

  return (
    <>
      <div
        data-slot="multi-select-composite"
        dir={nativeProps.dir}
        className={cn('flex w-full min-w-0 flex-col', chipsPlacement === 'below' && 'gap-space-1')}
        onBlur={handleCompositeBlur}
      >
        <Adorned
          slot="multi-select"
          fieldElement="div"
          layout="inset"
          size={size}
          before={before}
          after={afterNode}
          className={cn(
            multiSelectVariants({ size, disabled, className, chipsPlacement }),
            adornedPad(size, before != null, false),
            endClassName,
          )}
          fieldProps={fieldProps}
        >
          <div data-slot="multi-select-values" className={valuesClassName}>
            {chipsPlacement === 'inline' ? chips : null}
            {wide && !isEditable ? overlay : isEditable ? overlay : trigger}
          </div>
        </Adorned>
        {chipsPlacement === 'below' && chips.length > 0 ? (
          <div
            data-slot="multi-select-chips-below"
            className={cn('flex flex-wrap items-center gap-space-1', adornedPad(size, before != null, false))}
          >
            {chips}
          </div>
        ) : null}
        {!wide && !isEditable ? overlay : null}
      </div>
      {name != null && !disabled
        ? selected.map((selectedValue) => (
            <input key={selectedValue} type="hidden" data-slot="multi-select-value" name={name} value={selectedValue} />
          ))
        : null}
    </>
  )
}

export { MultiSelect, multiSelectVariants }
export type { MultiSelectProps }
