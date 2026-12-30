import { Controller, useForm } from 'react-hook-form'

import {
  Button,
  Checkbox,
  Field,
  Form,
  Input,
  PinInput,
  Radio,
  SegmentedControl,
  NativeSelect,
  Slider,
  Switch,
  Textarea,
} from '@macrox-pro/minis'

type FormValues = {
  email: string
  notes: string
  subscribe: boolean
  plan: 'free' | 'pro'
  city: string
  volume: number
  price: [number, number]
  period: 'day' | 'week'
  code: string
  alerts: boolean
}

export default function FormReactHookForm() {
  const { register, handleSubmit, control } = useForm<FormValues>({
    defaultValues: {
      email: '',
      notes: '',
      subscribe: false,
      plan: 'free',
      city: 'msk',
      volume: 40,
      price: [20, 80],
      period: 'day',
      code: '',
      alerts: false,
    },
  })

  return (
    <Form className="max-w-md" onSubmit={handleSubmit(() => undefined)}>
      <Field label="Email">
        <Input type="email" placeholder="you@example.com" {...register('email')} />
      </Field>
      <Field label="Notes">
        <Textarea placeholder="Please include a gift receipt." {...register('notes')} />
      </Field>
      <Field orientation="horizontal" label="Subscribe">
        <Checkbox {...register('subscribe')} />
      </Field>
      <Field orientation="horizontal" label="Free">
        <Radio value="free" {...register('plan')} />
      </Field>
      <Field orientation="horizontal" label="Pro">
        <Radio value="pro" {...register('plan')} />
      </Field>
      <Field label="City">
        <NativeSelect {...register('city')}>
          <option value="msk">Moscow</option>
          <option value="spb">Petersburg</option>
        </NativeSelect>
      </Field>
      <Controller
        name="volume"
        control={control}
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
        control={control}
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
        control={control}
        render={({ field }) => (
          <Field label="Period">
            <SegmentedControl
              items={[
                { value: 'day', label: 'Day' },
                { value: 'week', label: 'Week' },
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
        control={control}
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
      <Controller
        name="alerts"
        control={control}
        render={({ field }) => (
          <Field orientation="horizontal" label="Alerts">
            <Switch
              name={field.name}
              ref={field.ref}
              checked={field.value}
              onCheckedChange={field.onChange}
              onBlur={field.onBlur}
            />
          </Field>
        )}
      />
      <Button type="submit">Submit</Button>
    </Form>
  )
}
