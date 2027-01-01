import { act, fireEvent, render, waitFor } from '@testing-library/react'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { describe, expect, it } from 'vitest'

import { ColorPicker, Field, MultiSelect, PinInput, SegmentedControl, Select, Slider, Switch } from '@macrox-pro/minis'
import type { SelectOption } from '@macrox-pro/minis'

type FormValues = {
  alerts: boolean
  volume: number
  price: [number, number]
  period: string
  code: string
}

const defaultValues: FormValues = {
  alerts: true,
  volume: 25,
  price: [20, 80],
  period: 'b',
  code: '12',
}

function FormDemo({ formRef }: { formRef: { current: UseFormReturn<FormValues> | null } }) {
  const form = useForm<FormValues>({ defaultValues })
  useEffect(() => {
    formRef.current = form
  }, [form, formRef])
  return (
    <form>
      <Controller
        name="alerts"
        control={form.control}
        render={({ field }) => (
          <Field orientation="horizontal" label="Alerts">
            <Switch
              name={field.name}
              ref={field.ref}
              checked={field.value}
              onCheckedChange={field.onChange}
              onBlur={field.onBlur}
            >
              Alerts
            </Switch>
          </Field>
        )}
      />
      <Controller
        name="volume"
        control={form.control}
        render={({ field }) => (
          <Field label="Volume">
            <Slider
              name={field.name}
              ref={field.ref}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              min={0}
              max={100}
            />
          </Field>
        )}
      />
      <Controller
        name="price"
        control={form.control}
        render={({ field }) => (
          <Field label="Price">
            <Slider
              name={field.name}
              ref={field.ref}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              min={0}
              max={100}
            />
          </Field>
        )}
      />
      <Controller
        name="period"
        control={form.control}
        render={({ field }) => (
          <Field label="Period">
            <SegmentedControl
              items={[
                { value: 'a', label: 'A' },
                { value: 'b', label: 'B' },
              ]}
              name={field.name}
              ref={field.ref}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
            />
          </Field>
        )}
      />
      <Controller
        name="code"
        control={form.control}
        render={({ field }) => (
          <Field label="Code">
            <PinInput
              name={field.name}
              ref={field.ref}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
            />
          </Field>
        )}
      />
    </form>
  )
}

function renderForm() {
  const handle: { current: UseFormReturn<FormValues> | null } = { current: null }
  const view = render(<FormDemo formRef={handle} />)
  const form = handle.current as UseFormReturn<FormValues>
  return { view, form }
}

describe('Forms Controller wiring', () => {
  it('wires Switch, Slider, and SegmentedControl through Controller', () => {
    const { view, form } = renderForm()
    const { getByLabelText, container, unmount } = view

    expect(getByLabelText('Alerts')).toBeChecked()
    expect(getByLabelText('Volume')).toHaveValue('25')
    expect(view.getByRole('slider', { name: 'Price minimum' })).toHaveValue('20')
    expect(container.querySelector<HTMLInputElement>('input[type="radio"][value="b"]')).toBeChecked()
    expect(container.querySelector<HTMLInputElement>('[data-slot="pin-input-cell"]')).toHaveValue('1')
    expect(form.getValues()).toEqual(defaultValues)

    fireEvent.click(getByLabelText('Alerts'))
    expect(form.getValues('alerts')).toBe(false)

    fireEvent.change(getByLabelText('Volume'), { target: { value: '60' } })
    expect(form.getValues('volume')).toBe(60)

    fireEvent.change(view.getByRole('slider', { name: 'Price minimum' }), { target: { value: '35' } })
    expect(form.getValues('price')).toEqual([35, 80])

    fireEvent.click(container.querySelector<HTMLInputElement>('input[type="radio"][value="a"]') as HTMLInputElement)
    expect(form.getValues('period')).toBe('a')

    fireEvent.change(container.querySelector<HTMLInputElement>('[data-slot="pin-input-cell"]') as HTMLInputElement, {
      target: { value: '7' },
    })
    expect(form.getValues('code')).toBe('72')

    unmount()
  })

  it('associates Field labels placed inside Controller', () => {
    const { view } = renderForm()
    const labels = [...document.querySelectorAll('label[for]')] as HTMLLabelElement[]

    expect(labels.length).toBeGreaterThanOrEqual(2)
    expect(view.getByRole('group', { name: 'Price' })).toBeInTheDocument()
    expect(view.getByRole('group', { name: 'Code' })).toBeInTheDocument()
    expect(view.getByRole('radiogroup', { name: 'Period' })).toBeInTheDocument()
    for (const label of labels) {
      expect(label.control).toBeTruthy()
    }

    view.unmount()
  })
  it('reflects reset in the controls', () => {
    const { view, form } = renderForm()
    const { getByLabelText, container, unmount } = view

    act(() => {
      form.reset({ alerts: false, volume: 70, price: [10, 90], period: 'a', code: '99' })
    })

    expect(getByLabelText('Alerts')).not.toBeChecked()
    expect(getByLabelText('Volume')).toHaveValue('70')
    expect(view.getByRole('slider', { name: 'Price minimum' })).toHaveValue('10')
    expect(container.querySelector<HTMLInputElement>('input[type="radio"][value="a"]')).toBeChecked()
    expect(container.querySelector<HTMLInputElement>('[data-slot="pin-input-cell"]')).toHaveValue('9')
    expect(form.getValues()).toEqual({ alerts: false, volume: 70, price: [10, 90], period: 'a', code: '99' })

    unmount()
  })
})

type SelectFormValues = { city: string | null }

const selectOptions: SelectOption[] = [
  { value: 'msk', label: 'Moscow' },
  { value: 'spb', label: 'Petersburg' },
]

function SelectFormDemo({ formRef }: { formRef: { current: UseFormReturn<SelectFormValues> | null } }) {
  const form = useForm<SelectFormValues>({
    defaultValues: { city: null },
    mode: 'onBlur',
    shouldFocusError: true,
  })
  useEffect(() => {
    formRef.current = form
  }, [form, formRef])
  return (
    <form>
      <Controller
        name="city"
        control={form.control}
        rules={{ required: 'City is required' }}
        render={({ field, fieldState }) => (
          <Field label="Destination" error={fieldState.error?.message}>
            <Select
              options={selectOptions}
              name={field.name}
              ref={field.ref}
              value={field.value ?? null}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              placeholder="Choose a city"
              editable
            />
          </Field>
        )}
      />
    </form>
  )
}

describe('Select Controller wiring', () => {
  it('syncs value, hidden input, reset and error with RHF and marks the field touched on blur', async () => {
    const handle: { current: UseFormReturn<SelectFormValues> | null } = { current: null }
    const view = render(<SelectFormDemo formRef={handle} />)
    const form = handle.current as UseFormReturn<SelectFormValues>
    const trigger = view.container.querySelector<HTMLInputElement>('[data-slot="select"]') as HTMLInputElement
    expect(trigger).toHaveAttribute('placeholder', 'Choose a city')
    expect(view.container.querySelector('input[type="hidden"]')).toBeNull()

    trigger.focus()
    const option = await view.findByRole('option', { name: 'Moscow' })
    fireEvent.click(option)
    expect(form.getValues('city')).toBe('msk')
    expect(view.container.querySelector<HTMLInputElement>('input[data-slot="select-value"]')?.value).toBe('msk')
    await waitFor(() => expect(trigger).toHaveValue('Moscow'))

    act(() => {
      form.setError('city', { message: 'Required' })
    })
    expect(view.getByText('Required')).toBeInTheDocument()
    expect(trigger).toHaveAttribute('aria-invalid', 'true')

    act(() => {
      form.reset({ city: 'spb' })
    })
    expect(trigger).toHaveValue('Petersburg')
    expect(view.queryByText('Required')).toBeNull()
    expect(trigger).not.toHaveAttribute('aria-invalid', 'true')

    act(() => {
      form.reset({ city: null })
    })
    expect(trigger).toHaveValue('')
    trigger.focus()
    fireEvent.blur(trigger, { relatedTarget: document.body })
    await waitFor(() => expect(form.formState.touchedFields.city).toBe(true))

    fireEvent.submit(view.container.querySelector('form') as HTMLFormElement)
    await view.findByText('City is required')
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    await waitFor(() => expect(trigger).toHaveFocus())
    view.unmount()
  })
})

type MultiSelectFormValues = { cities: string[] }

const multiOptions: SelectOption[] = [
  { value: 'msk', label: 'Moscow' },
  { value: 'spb', label: 'Petersburg' },
  { value: 'ekb', label: 'Yekaterinburg' },
]

function MultiSelectFormDemo({ formRef }: { formRef: { current: UseFormReturn<MultiSelectFormValues> | null } }) {
  const form = useForm<MultiSelectFormValues>({
    defaultValues: { cities: ['msk'] },
    mode: 'onBlur',
    shouldFocusError: true,
  })
  useEffect(() => {
    formRef.current = form
  }, [form, formRef])
  return (
    <form>
      <Controller
        name="cities"
        control={form.control}
        rules={{ validate: (value) => value.length > 0 || 'Choose at least one city' }}
        render={({ field, fieldState }) => (
          <Field label="Cities" error={fieldState.error?.message}>
            <MultiSelect
              options={multiOptions}
              name={field.name}
              ref={field.ref}
              value={field.value ?? []}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              placeholder="Choose cities"
              clearable
              editable
              chipsPlacement="below"
            />
          </Field>
        )}
      />
    </form>
  )
}

describe('MultiSelect Controller wiring', () => {
  it('reflects value, hidden inputs, reset, error, focus and composite blur', async () => {
    const handle: { current: UseFormReturn<MultiSelectFormValues> | null } = { current: null }
    const view = render(<MultiSelectFormDemo formRef={handle} />)
    const form = handle.current as UseFormReturn<MultiSelectFormValues>
    const trigger = view.container.querySelector<HTMLInputElement>(
      '[data-slot="multi-select-input"]',
    ) as HTMLInputElement
    expect(view.container.querySelector('[data-slot="multi-select-chip"]')).toHaveTextContent('Moscow')
    const hiddenValues = () =>
      [...view.container.querySelectorAll<HTMLInputElement>('input[data-slot="multi-select-value"]')].map(
        (input) => input.value,
      )
    expect(hiddenValues()).toEqual(['msk'])

    trigger.focus()
    fireEvent.click(await view.findByRole('option', { name: 'Petersburg' }))
    expect(form.getValues('cities')).toEqual(['msk', 'spb'])
    expect(hiddenValues()).toEqual(['msk', 'spb'])
    expect(view.container.querySelectorAll('[data-slot="multi-select-chip"]')).toHaveLength(2)
    expect(trigger).toHaveFocus()
    const chipRemove = view.container.querySelector<HTMLButtonElement>('[data-slot="multi-select-remove"]')!
    chipRemove.focus()
    fireEvent.blur(trigger, { relatedTarget: chipRemove })
    expect(form.formState.touchedFields.cities).toBeFalsy()
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('[data-slot="popover"], [data-slot="sheet"]')).toBeNull())

    act(() => {
      form.setError('cities', { message: 'Too many cities' })
    })
    expect(view.getByText('Too many cities')).toBeInTheDocument()
    expect(trigger).toHaveAttribute('aria-invalid', 'true')

    act(() => {
      form.reset({ cities: ['spb'] })
    })
    expect(view.container.querySelector('[data-slot="multi-select-chip"]')).toHaveTextContent('Petersburg')
    expect(hiddenValues()).toEqual(['spb'])
    expect(view.queryByText('Too many cities')).toBeNull()
    expect(trigger.getAttribute('aria-invalid')).not.toBe('true')

    act(() => {
      form.reset({ cities: [] })
    })
    trigger.focus()
    fireEvent.blur(trigger, { relatedTarget: document.body })
    await waitFor(() => expect(form.formState.touchedFields.cities).toBe(true))
    fireEvent.submit(view.container.querySelector('form') as HTMLFormElement)
    await view.findByText('Choose at least one city')
    expect(trigger.getAttribute('aria-invalid')).toBe('true')
    await waitFor(() => expect(trigger).toHaveFocus())
    view.unmount()
  })
})

type ColorFormValues = { accent: string }

function ColorPickerFormDemo({
  formRef,
  onChangeCount,
}: {
  formRef: { current: UseFormReturn<ColorFormValues> | null }
  onChangeCount: { current: number }
}) {
  const form = useForm<ColorFormValues>({ defaultValues: { accent: '#2563EB' } })
  useEffect(() => {
    formRef.current = form
  }, [form, formRef])
  return (
    <form>
      <Controller
        name="accent"
        control={form.control}
        render={({ field }) => (
          <Field label="Accent color">
            <ColorPicker
              name={field.name}
              ref={field.ref}
              value={field.value}
              onValueChange={(value) => {
                onChangeCount.current += 1
                field.onChange(value)
              }}
              onBlur={field.onBlur}
            />
          </Field>
        )}
      />
    </form>
  )
}

describe('ColorPicker Controller wiring', () => {
  it('commits uppercase edits once, ignores invalid drafts and resets canonically', async () => {
    const handle: { current: UseFormReturn<ColorFormValues> | null } = { current: null }
    const onChangeCount = { current: 0 }
    const view = render(<ColorPickerFormDemo formRef={handle} onChangeCount={onChangeCount} />)
    const form = handle.current as UseFormReturn<ColorFormValues>
    const trigger = view.container.querySelector<HTMLButtonElement>('[data-slot="color-picker"]') as HTMLButtonElement
    const hidden = view.container.querySelector<HTMLInputElement>(
      'input[data-slot="color-picker-input"]',
    ) as HTMLInputElement
    const formDataValue = () => new FormData(view.container.querySelector('form') as HTMLFormElement).get('accent')
    expect(form.getValues('accent')).toBe('#2563EB')
    expect(hidden).toHaveValue('#2563EB')
    expect(formDataValue()).toBe('#2563EB')

    fireEvent.click(trigger)
    const dialog = await view.findByRole('dialog', { name: 'Choose color' })
    const hex = view.getByRole('textbox', { name: 'Hex' })
    fireEvent.change(hex, { target: { value: '00ff00' } })
    expect(onChangeCount.current).toBe(1)
    expect(form.getValues('accent')).toBe('#00FF00')
    expect(hidden).toHaveValue('#00FF00')
    expect(trigger).toHaveTextContent('#00FF00')
    expect(formDataValue()).toBe('#00FF00')

    act(() => {
      form.reset()
    })
    expect(form.getValues('accent')).toBe('#2563EB')
    expect(hidden).toHaveValue('#2563EB')
    expect(trigger).toHaveTextContent('#2563EB')
    expect(hex).toHaveValue('#2563EB')
    expect(formDataValue()).toBe('#2563EB')
    expect(onChangeCount.current).toBe(1)

    fireEvent.change(hex, { target: { value: '#12' } })
    expect(hex).toHaveValue('#12')
    expect(hex).toHaveAttribute('aria-invalid', 'true')
    expect(form.getValues('accent')).toBe('#2563EB')
    expect(hidden).toHaveValue('#2563EB')
    expect(formDataValue()).toBe('#2563EB')
    expect(onChangeCount.current).toBe(1)

    fireEvent.blur(hex)
    expect(hex).toHaveValue('#2563EB')
    expect(hex).not.toHaveAttribute('aria-invalid')
    expect(document.querySelector('[data-slot="field-error"]')).toBeNull()
    expect(form.getValues('accent')).toBe('#2563EB')
    expect(hidden).toHaveValue('#2563EB')
    expect(onChangeCount.current).toBe(1)
    view.unmount()
    expect(dialog).toBeDefined()
  })
})
