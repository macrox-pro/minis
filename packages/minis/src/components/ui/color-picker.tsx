import { useMergeRefs } from '@floating-ui/react'
import type { ChangeEvent, ComponentProps, MouseEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

import { useFieldPopup } from '../../hooks/use-field-popup'
import { tv } from '../../lib/cn'
import { DEFAULT_HEX_COLOR, formatHexColor, normalizeExternalHex, parseHexColor } from '../../lib/color'
import type { RgbColor } from '../../lib/color'
import { useControllableState } from '../../lib/controllable-state'
import { DEFAULT_LABELS } from '../../lib/labels'
import { Button } from './button'
import { Caption } from './caption'
import { Field } from './field'
import { FieldContext, useFieldControl } from './field-context'
import { FieldPopup } from './field-popup'
import { Input } from './input'
import { Slider } from './slider'
import { Stack } from './stack'

const colorPickerVariants = tv({
  base: 'w-full justify-start gap-space-2 font-weight-3',
})

/**
 * Opaque sRGB color field: a named trigger showing a decorative swatch and
 * canonical hex value, opening a responsive FieldPopup editor with a native
 * color shortcut, labeled Red/Green/Blue sliders, a hex input and Done.
 */
type ColorPickerProps = Omit<
  ComponentProps<'button'>,
  'value' | 'defaultValue' | 'onChange' | 'name' | 'type' | 'children'
> & {
  /** Controlled canonical value; `#RRGGBB` is accepted case-insensitively and malformed input falls back to black. */
  value?: string
  /** Initial value when uncontrolled; defaults to black. */
  defaultValue?: string
  /** Called once per valid change with the canonical uppercase `#RRGGBB` value. */
  onValueChange?: (value: string) => void
  /** Controlled overlay open state. */
  open?: boolean
  /** Initial overlay open state when uncontrolled. */
  defaultOpen?: boolean
  /** Called when the overlay requests opening or closing. */
  onOpenChange?: (open: boolean) => void
  /** Per-surface enter and exit durations in milliseconds. */
  motion?: { enter?: number; exit?: number }
  /** Disables the trigger, closes an open editor and excludes the hidden input from submission. */
  disabled?: boolean
  /** Hidden input name submitting the canonical uppercase value unless disabled. */
  name?: string
  /** Visible title in the narrow Sheet and accessible name of the overlay dialog. Defaults to `Choose color`. */
  dialogTitle?: string
  labels?: {
    /** Accessible label of the native color input. */
    pickColor?: string
    red?: string
    green?: string
    blue?: string
    hex?: string
    hexDescription?: string
    hexError?: string
    done?: string
  }
}

function ColorPicker(controlProps: ColorPickerProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    open,
    defaultOpen,
    onOpenChange,
    motion,
    disabled = false,
    name,
    dialogTitle = DEFAULT_LABELS.chooseColor,
    labels,
    className,
    ref,
    onClick,
    ...triggerProps
  } = useFieldControl(controlProps)
  const hexErrorLabel = labels?.hexError ?? DEFAULT_LABELS.hexError
  const { overlayId, isOpen, setIsOpen, wide, overlayRef } = useFieldPopup({
    open,
    defaultOpen,
    onOpenChange,
    focusSelector: 'input[type="color"]',
  })
  const normalizedValue = value === undefined ? undefined : (normalizeExternalHex(value) ?? DEFAULT_HEX_COLOR)
  const normalizedDefault = normalizeExternalHex(defaultValue) ?? DEFAULT_HEX_COLOR
  const [currentHex, setCurrentHex] = useControllableState<string>({
    value: normalizedValue,
    defaultValue: normalizedDefault,
    onChange: onValueChange,
  })
  const [hexDraft, setHexDraft] = useState<string | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const mergedTriggerRef = useMergeRefs([triggerRef, ref])
  const editorOpen = isOpen && !disabled
  const rgb = parseHexColor(currentHex) ?? { r: 0, g: 0, b: 0 }
  const hexInvalid = hexDraft != null
  const [wasEditorOpen, setWasEditorOpen] = useState(editorOpen)

  if (wasEditorOpen !== editorOpen) {
    setWasEditorOpen(editorOpen)
    if (!editorOpen && hexDraft != null) setHexDraft(null)
  }

  useEffect(() => {
    if (disabled && isOpen) setIsOpen(false)
  }, [disabled, isOpen, setIsOpen])

  function commitColor(next: RgbColor) {
    setHexDraft(null)
    setCurrentHex(formatHexColor(next))
  }

  function handleTriggerClick(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event)
    if (event.defaultPrevented || disabled) return
    if (!editorOpen) triggerRef.current?.focus({ preventScroll: true })
    // At wide widths the FieldPopup Popover owns the click toggle.
    if (wide) return
    setIsOpen(!isOpen)
  }

  function handleNativeChange(event: ChangeEvent<HTMLInputElement>) {
    const parsed = parseHexColor(event.target.value)
    if (parsed != null) commitColor(parsed)
  }

  function handleHexChange(event: ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value
    const parsed = parseHexColor(raw)
    if (parsed == null) {
      setHexDraft(raw)
      return
    }
    setHexDraft(null)
    setCurrentHex(formatHexColor(parsed))
  }

  function handleHexBlur() {
    if (hexDraft != null) setHexDraft(null)
  }

  const trigger = (
    <Button
      ref={mergedTriggerRef}
      type="button"
      variant="outline"
      data-slot="color-picker"
      className={colorPickerVariants({ className })}
      disabled={disabled}
      aria-haspopup="dialog"
      aria-expanded={editorOpen}
      aria-controls={editorOpen ? overlayId : undefined}
      onClick={handleTriggerClick}
      {...triggerProps}
      before={
        <span
          data-slot="color-picker-swatch"
          aria-hidden="true"
          className="inline-block size-icon-md shrink-0 rounded-control border border-border"
          style={{ backgroundColor: currentHex }}
        />
      }
    >
      <span data-slot="color-picker-value" className="tabular-nums">
        {currentHex}
      </span>
    </Button>
  )

  const editor = (
    <FieldContext value={null}>
      <div data-slot="color-picker-editor" className="flex flex-col gap-space-3">
        <Field label={labels?.pickColor ?? DEFAULT_LABELS.pickColor}>
          <Input
            type="color"
            value={currentHex.toLowerCase()}
            onChange={handleNativeChange}
            className="cursor-pointer p-space-1"
          />
        </Field>
        <Field label={labels?.red ?? DEFAULT_LABELS.red}>
          <Slider
            min={0}
            max={255}
            step={1}
            value={rgb.r}
            onValueChange={(next) => commitColor({ ...rgb, r: next })}
            after={<span className="w-10 text-end tabular-nums">{rgb.r}</span>}
          />
        </Field>
        <Field label={labels?.green ?? DEFAULT_LABELS.green}>
          <Slider
            min={0}
            max={255}
            step={1}
            value={rgb.g}
            onValueChange={(next) => commitColor({ ...rgb, g: next })}
            after={<span className="w-10 text-end tabular-nums">{rgb.g}</span>}
          />
        </Field>
        <Field label={labels?.blue ?? DEFAULT_LABELS.blue}>
          <Slider
            min={0}
            max={255}
            step={1}
            value={rgb.b}
            onValueChange={(next) => commitColor({ ...rgb, b: next })}
            after={<span className="w-10 text-end tabular-nums">{rgb.b}</span>}
          />
        </Field>
        <Stack gap="sm">
          <Field
            label={labels?.hex ?? DEFAULT_LABELS.hex}
            description={labels?.hexDescription ?? DEFAULT_LABELS.hexDescription}
            error={hexInvalid ? hexErrorLabel : undefined}
          >
            <Input
              value={hexDraft ?? currentHex}
              onChange={handleHexChange}
              onBlur={handleHexBlur}
              autoComplete="off"
              spellCheck={false}
              className="font-mono"
            />
          </Field>
          {!hexInvalid ? (
            <Caption Component="p" aria-hidden="true" className="invisible min-w-0 [overflow-wrap:anywhere]">
              {hexErrorLabel}
            </Caption>
          ) : null}
        </Stack>
        <div data-slot="color-picker-footer" className="flex justify-end">
          <Button type="button" size="sm" data-slot="color-picker-done" onClick={() => setIsOpen(false)}>
            {labels?.done ?? DEFAULT_LABELS.done}
          </Button>
        </div>
      </div>
    </FieldContext>
  )

  const overlay = (
    <FieldPopup
      wide={wide}
      open={editorOpen}
      onOpenChange={setIsOpen}
      overlayId={overlayId}
      overlayRef={overlayRef}
      label={dialogTitle}
      trigger={trigger}
      motion={motion}
    >
      {editor}
    </FieldPopup>
  )

  const hiddenInput = (
    <input type="hidden" data-slot="color-picker-input" name={name} value={currentHex} disabled={disabled} />
  )

  if (wide) {
    return (
      <>
        {overlay}
        {hiddenInput}
      </>
    )
  }
  return (
    <>
      {trigger}
      {overlay}
      {hiddenInput}
    </>
  )
}

export { ColorPicker, colorPickerVariants }
export type { ColorPickerProps }
