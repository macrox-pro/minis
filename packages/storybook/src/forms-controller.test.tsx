import { act, fireEvent, render } from '@testing-library/react'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { describe, expect, it } from 'vitest'

import { Field, PinInput, SegmentedControl, Slider, Switch } from '@macrox-pro/minis'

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
    expect(view.getByRole('slider', { name: 'Minimum' })).toHaveValue('20')
    expect(container.querySelector<HTMLInputElement>('input[type="radio"][value="b"]')).toBeChecked()
    expect(container.querySelector<HTMLInputElement>('[data-slot="pin-input-cell"]')).toHaveValue('1')
    expect(form.getValues()).toEqual(defaultValues)

    fireEvent.click(getByLabelText('Alerts'))
    expect(form.getValues('alerts')).toBe(false)

    fireEvent.change(getByLabelText('Volume'), { target: { value: '60' } })
    expect(form.getValues('volume')).toBe(60)

    fireEvent.change(view.getByRole('slider', { name: 'Minimum' }), { target: { value: '35' } })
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
    expect(view.getByRole('slider', { name: 'Minimum' })).toHaveValue('10')
    expect(container.querySelector<HTMLInputElement>('input[type="radio"][value="a"]')).toBeChecked()
    expect(container.querySelector<HTMLInputElement>('[data-slot="pin-input-cell"]')).toHaveValue('9')
    expect(form.getValues()).toEqual({ alerts: false, volume: 70, price: [10, 90], period: 'a', code: '99' })

    unmount()
  })
})
