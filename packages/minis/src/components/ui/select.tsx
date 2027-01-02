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
import { DEFAULT_LABELS } from '../../lib/labels'
import { findSelectOption, findSelectOptionMatch, normalizeCreatedSelectOption } from '../../lib/select-options'
import type { SelectOption } from '../../lib/select-options'
import { Adorned, adornedPad } from './adornment'
import { fieldBase, fieldSizes } from './control'
import { FieldPopup } from './field-popup'
import { useFieldControl } from './field-context'
import { ChevronDownIcon } from './icons'
import { isInOptionComposite, OptionPopup } from './internal-option-popup'
import type { OptionPopupLabels } from './internal-option-popup'
import { Input } from './input'

const selectVariants = tv({
  base: cn(fieldBase, 'flex items-center justify-between gap-gap-control-sm text-start'),
  variants: {
    size: {
      sm: cn(
        fieldSizes.sm,
        'pe-[calc(var(--minis-padding-control-sm)+var(--minis-size-icon-sm)+var(--minis-gap-control-sm))]',
      ),
      md: cn(
        fieldSizes.md,
        'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
      ),
      lg: cn(
        fieldSizes.lg,
        'pe-[calc(var(--minis-padding-control-lg)+var(--minis-size-icon-lg)+var(--minis-gap-control-lg))]',
      ),
    },
  },
  defaultVariants: { size: 'md' },
})

const selectValueVariants = tv({
  base: 'flex min-w-0 flex-1 items-center gap-gap-control-md overflow-hidden text-start',
  variants: {
    size: {
      sm: '[&_svg]:size-icon-sm',
      md: '[&_svg]:size-icon-md',
      lg: '[&_svg]:size-icon-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

const selectAfterVariants = tv({
  base: 'pointer-events-none inline-flex items-center',
  variants: {
    size: {
      sm: 'gap-gap-control-sm',
      md: 'gap-gap-control-md',
      lg: 'gap-gap-control-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

const selectEditableInputVariants = tv({
  base: 'flex items-center justify-between gap-gap-control-sm text-start',
  variants: {
    size: { sm: '', md: '', lg: '' },
    after: { true: '', false: '' },
  },
  compoundVariants: [
    {
      size: 'sm',
      after: false,
      class: 'pe-[calc(var(--minis-padding-control-sm)+var(--minis-size-icon-sm)+var(--minis-gap-control-sm))]',
    },
    {
      size: 'md',
      after: false,
      class: 'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
    },
    {
      size: 'lg',
      after: false,
      class: 'pe-[calc(var(--minis-padding-control-lg)+var(--minis-size-icon-lg)+var(--minis-gap-control-lg))]',
    },
    {
      size: 'sm',
      after: true,
      class:
        'pe-[calc(var(--minis-padding-control-sm)+var(--minis-size-icon-sm)+var(--minis-size-icon-sm)+var(--minis-gap-control-sm)+var(--minis-gap-control-sm))]',
    },
    {
      size: 'md',
      after: true,
      class:
        'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md)+var(--minis-gap-control-md))]',
    },
    {
      size: 'lg',
      after: true,
      class:
        'pe-[calc(var(--minis-padding-control-lg)+var(--minis-size-icon-lg)+var(--minis-size-icon-lg)+var(--minis-gap-control-lg)+var(--minis-gap-control-lg))]',
    },
  ],
  defaultVariants: { size: 'md', after: false },
})

type SelectCommonProps = {
  /** Options rendered in the popup and resolved for the selected label. */
  options: SelectOption[]
  /** Selected option value, or `null` for no selection. Omit to stay uncontrolled. */
  value?: string | null
  /** Initial selected value when uncontrolled. */
  defaultValue?: string | null
  /** Called with the next selected value, or `null` when cleared or removed. */
  onValueChange?: (value: string | null) => void
  /** Placeholder shown while no value is selected. */
  placeholder?: string
  /** Shared field size; defaults to `md`. */
  size?: 'sm' | 'md' | 'lg'
  /** Content rendered inside the leading padding edge. */
  before?: ReactNode
  /** Content rendered inside the trailing padding edge before the built-in chevron. */
  after?: ReactNode
  /** Disables the control and omits its hidden form input. */
  disabled?: boolean
  /** Form field name for the hidden input; omitted while disabled or empty. */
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
  /** Per-control dialogTitle, listbox, search, manageTitle, done, editOptions, and create/delete labels. */
  labels?: OptionPopupLabels
  /** Replaces the default option row content. Keep it presentational. */
  renderOption?: (option: SelectOption, state: { selected: boolean; active: boolean; disabled: boolean }) => ReactNode
  /** Controlled option editing; called with the next option array after a create or removal. */
  onOptionsChange?: (options: SelectOption[]) => void
}

type SelectButtonProps = Omit<
  ComponentProps<'button'>,
  'value' | 'defaultValue' | 'size' | 'type' | 'children' | 'ref'
> &
  SelectCommonProps & {
    /** Enables the inline input combobox with explicit Create and custom-option Manage actions. */
    editable?: false
    /** Shows a search input in the popup. Defaults to `false`. */
    searchable?: boolean
    /** Replaces the selected trigger content. */
    renderValue?: (option: SelectOption) => ReactNode
    /** Not available unless `editable` is `true`. */
    createOption?: never
    /** The non-editable button ref. */
    ref?: Ref<HTMLButtonElement>
  }

type SelectEditableProps = Omit<
  ComponentProps<'input'>,
  'value' | 'defaultValue' | 'size' | 'type' | 'children' | 'ref' | 'name' | 'required' | 'pattern'
> &
  SelectCommonProps & {
    /** Enables the inline input combobox with explicit Create and custom-option Manage actions. */
    editable: true
    /** Inline editable Select is searchable by definition. */
    searchable?: true
    /** Not available in editable mode; the input shows the option label or raw value. */
    renderValue?: never
    /** Builds a new option after explicit Create activation; the stored option is always marked custom. Defaults to the trimmed input for value and label. */
    createOption?: (input: string) => Omit<SelectOption, 'disabled'>
    /** The editable input ref. */
    ref?: Ref<HTMLInputElement>
  }

type SelectProps = SelectButtonProps | SelectEditableProps

/** Custom single select with a button mode and an inline editable input-combobox mode. */
function Select(controlProps: SelectProps) {
  const {
    options,
    value,
    defaultValue,
    onValueChange,
    placeholder,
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
    searchable = false,
    filterOption,
    virtual,
    searchValue,
    onSearchChange,
    empty,
    labels,
    renderOption,
    renderValue,
    editable = false,
    createOption,
    onOptionsChange,
    className,
    ref,
    onClick,
    onBlur,
    onFocus,
    onChange,
    onKeyDown,
    ...nativeProps
  } = useFieldControl(controlProps)
  const isEditable = editable
  const [selected, setSelected] = useControllableState<string | null>({
    value,
    defaultValue: defaultValue ?? null,
    onChange: onValueChange,
  })
  const [internalQuery, setInternalQuery] = useState('')
  const [mountedActiveId, setMountedActiveId] = useState<string | null>(null)
  const query = searchValue ?? internalQuery
  const searchablePopup = !isEditable && searchable
  const { overlayId, isOpen, setIsOpen, wide, overlayRef } = useFieldPopup({
    open,
    defaultOpen,
    onOpenChange,
    focusSelector: searchablePopup ? '[data-slot="select-search"]' : '[data-slot="select-listbox"]',
    focusOnOpen: !isEditable,
  })
  const listboxId = `${overlayId}-listbox`
  const buttonRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const manageOptionsButtonRef = useRef<HTMLButtonElement>(null)
  const suppressTabRestoreFocusRef = useRef(false)
  const tabOutBlurReportedRef = useRef(false)
  const mergedButtonRef = useMergeRefs([buttonRef, ref as Ref<HTMLButtonElement> | undefined])
  const mergedInputRef = useMergeRefs([inputRef, ref as Ref<HTMLInputElement> | undefined])
  const { availableOptions, addOption, removeOption } = useEditableOptions({ options, onOptionsChange })
  const customOptions = useMemo(() => availableOptions.filter((option) => option.custom === true), [availableOptions])
  const [manageOptions, setManageOptions] = useState(false)
  const manageOptionsOpen = isEditable && isOpen && manageOptions && customOptions.length > 0
  const showManageOptions = isEditable && isOpen && customOptions.length > 0 && !manageOptionsOpen && !disabled
  const selectedOption = selected == null ? undefined : findSelectOption(availableOptions, selected)
  const selectedDisplay = selectedOption?.label ?? selected ?? ''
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

  function requestOpen(next: boolean, closeQuery = selectedDisplay, preserveQuery = false, forceRequest = false) {
    if (next && suppressTabRestoreFocusRef.current) {
      if (!forceRequest) return
      suppressTabRestoreFocusRef.current = false
    }
    if (next) overlayRef.current?.removeAttribute('inert')
    if (openRequest.current === next && !forceRequest) return
    if (next) tabOutBlurReportedRef.current = false
    openRequest.current = next
    if (!next) setManageOptions(false)
    if (next) {
      if (isEditable && !preserveQuery) handleQueryChange(selectedDisplay)
    } else if (isEditable) {
      handleQueryChange(closeQuery)
    } else if (searchValue === undefined) {
      setInternalQuery('')
    }
    setIsOpen(next)
  }

  function handleSelectOption(option: SelectOption) {
    if (option.disabled) return
    setSelected(option.value)
    requestOpen(false, option.label)
  }

  function handleCreateOption(input: string) {
    const trimmed = input.trim()
    if (trimmed === '') return
    const queryMatch = findSelectOptionMatch(availableOptions, trimmed)
    if (queryMatch) {
      if (!queryMatch.disabled) handleSelectOption(queryMatch)
      return
    }
    const created =
      typeof createOption === 'function'
        ? normalizeCreatedSelectOption(createOption(trimmed))
        : { value: trimmed, label: trimmed, custom: true }
    const collision = findSelectOptionMatch(availableOptions, created.value, created.label)
    if (collision) {
      if (!collision.disabled) handleSelectOption(collision)
      return
    }
    addOption(created)
    setSelected(created.value)
    requestOpen(false, created.label)
  }

  function handleDeleteOption(option: SelectOption) {
    if (!isEditable || disabled || option.disabled || !option.custom) return
    removeOption(option.value)
    if (selected === option.value) {
      setSelected(null)
      handleQueryChange('')
    }
    if (customOptions.length === 1) {
      setManageOptions(false)
      inputRef.current?.focus({ preventScroll: true })
    }
  }

  function handleDoneManagingOptions() {
    setManageOptions(false)
    inputRef.current?.focus({ preventScroll: true })
  }

  function handleManageEscape() {
    requestOpen(false)
    inputRef.current?.focus({ preventScroll: true })
  }

  function handleCompositeBlur(event: FocusEvent<HTMLElement>) {
    if (
      isInOptionComposite(
        event.relatedTarget,
        isEditable ? inputRef.current : buttonRef.current,
        'select-field',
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
    if (isInOptionComposite(event.relatedTarget, buttonRef.current, 'select-field', overlayRef.current)) return
    event.stopPropagation()
    handleCompositeBlur(event)
  }

  function handleTabOut() {
    suppressTabRestoreFocusRef.current = true
    tabOutBlurReportedRef.current = false
    inputRef.current?.focus({ preventScroll: true })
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
    if (disabled || isOpen) return
    requestOpen(true)
    inputRef.current?.select()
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
    beginEditing()
  }

  const popupState = useOptionPopup({
    listboxId,
    options: availableOptions,
    selected: selected == null ? [] : [selected],
    query,
    filterOption,
    open: isOpen,
    searchable: isEditable || searchablePopup,
    typeaheadDelay,
    onSelect: handleSelectOption,
    onCreate: isEditable ? handleCreateOption : undefined,
  })

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    ;(onKeyDown as KeyboardEventHandler<HTMLInputElement> | undefined)?.(event)
    if (event.defaultPrevented) return
    if (event.key === 'Tab' && !event.shiftKey && showManageOptions) {
      event.preventDefault()
      manageOptionsButtonRef.current?.focus({ preventScroll: true })
      return
    }
    if (!isOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) beginEditing()
    popupState.onKeyDown(event, 'input')
  }

  const afterNode = (
    <span className={selectAfterVariants({ size })}>
      {after}
      <ChevronDownIcon />
    </span>
  )
  const adorned = before != null || after != null

  const valueNode =
    selectedOption != null ? (
      renderValue ? (
        renderValue(selectedOption)
      ) : (
        <>
          {selectedOption.icon != null ? (
            <span data-slot="select-value-icon" aria-hidden="true" className="inline-flex shrink-0 items-center">
              {selectedOption.icon}
            </span>
          ) : null}
          <span data-slot="select-value-label" className="truncate">
            {selectedOption.label}
          </span>
        </>
      )
    ) : selected != null ? (
      <span data-slot="select-raw-value" className="truncate">
        {selected}
      </span>
    ) : placeholder != null ? (
      <span data-slot="select-placeholder" className="truncate text-muted-foreground">
        {placeholder}
      </span>
    ) : null

  const buttonTrigger = (
    <button
      ref={mergedButtonRef}
      type="button"
      data-slot="select"
      disabled={disabled}
      className={cn(
        selectVariants({ size, className }),
        adorned ? adornedPad(size, before != null, true, after != null) : undefined,
      )}
      {...(nativeProps as ComponentProps<'button'>)}
      onChange={onChange as ComponentProps<'button'>['onChange']}
      onFocus={onFocus as ComponentProps<'button'>['onFocus']}
      onKeyDown={onKeyDown as ComponentProps<'button'>['onKeyDown']}
      aria-haspopup="listbox"
      aria-expanded={isOpen}
      aria-controls={listboxId}
      onClick={handleButtonClick}
      onBlur={handleCompositeBlur}
    >
      <span data-slot="select-value-content" className={selectValueVariants({ size })}>
        {valueNode}
      </span>
    </button>
  )

  const inputTrigger = (
    <Input
      {...(nativeProps as ComponentProps<'input'>)}
      ref={mergedInputRef}
      type="text"
      data-slot="select"
      size={size}
      before={before}
      after={afterNode}
      placeholder={placeholder}
      disabled={disabled}
      role="combobox"
      aria-autocomplete="list"
      aria-haspopup="listbox"
      aria-expanded={isOpen && !manageOptionsOpen}
      aria-controls={isOpen && !manageOptionsOpen ? listboxId : undefined}
      aria-activedescendant={
        isOpen && !manageOptionsOpen && mountedActiveId === popupState.activeId ? popupState.activeId : undefined
      }
      value={isOpen ? query : selectedDisplay}
      className={cn(selectEditableInputVariants({ size, after: after != null }), className)}
      onClick={handleInputClick}
      onFocus={handleInputFocus}
      onChange={(event: ChangeEvent<HTMLInputElement>) => {
        handleQueryChange(event.target.value)
        if (!isOpen) requestOpen(true, selectedDisplay, true, true)
        ;(onChange as ComponentProps<'input'>['onChange'])?.(event)
      }}
      onKeyDown={handleInputKeyDown}
      onBlur={handleCompositeBlur}
    />
  )

  const popup = (
    <OptionPopup
      slot="select"
      listboxId={listboxId}
      options={popupState.visibleOptions}
      selected={selected == null ? [] : [selected]}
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
      onDoneManagingOptions={handleDoneManagingOptions}
      onFocusInput={handleDoneManagingOptions}
      onManageEscape={handleManageEscape}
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
      trigger={isEditable ? inputTrigger : buttonTrigger}
      matchTriggerWidth
      ignoreOutsidePress={(target) =>
        isInOptionComposite(
          target,
          isEditable ? inputRef.current : buttonRef.current,
          'select-field',
          overlayRef.current,
        )
      }
      className="w-[min(20rem,calc(100vw-1rem))] p-space-2"
      motion={motion}
    >
      {popup}
    </FieldPopup>
  )

  return (
    <>
      {isEditable ? (
        <Adorned slot="select" layout="inset" size={size}>
          {overlay}
        </Adorned>
      ) : (
        <>
          <Adorned slot="select" layout="inset" size={size} before={before} after={afterNode}>
            {wide ? overlay : buttonTrigger}
          </Adorned>
          {wide ? null : overlay}
        </>
      )}
      {name != null && !disabled && selected != null ? (
        <input type="hidden" data-slot="select-value" name={name} value={selected} />
      ) : null}
    </>
  )
}

export { Select, selectVariants }
export type { SelectOption, SelectProps }
