import type { Meta, StoryObj } from '@storybook/react-vite'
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
  Select,
  Slider,
  Switch,
  Textarea,
} from '@macrox-pro/minis'

const defaultSource = `<Form className="max-w-md" onSubmit={(event) => event.preventDefault()}>
  <Field label="Email">
    <Input name="email" type="email" placeholder="Email" />
  </Field>
  <Field label="Notes">
    <Textarea name="notes" placeholder="Notes" />
  </Field>
  <Field label="Subscribe">
    <Checkbox name="subscribe" />
  </Field>
  <Field label="Free">
    <Radio name="plan" value="free" defaultChecked />
  </Field>
  <Field label="Pro">
    <Radio name="plan" value="pro" />
  </Field>
  <Field label="City">
    <Select name="city" defaultValue="msk">
      <option value="msk">Moscow</option>
      <option value="spb">Petersburg</option>
    </Select>
  </Field>
  <Field label="Volume">
    <Slider name="volume" defaultValue={40} min={0} max={100} />
  </Field>
  <Field label="Alerts">
    <Switch defaultChecked={false}>Alerts</Switch>
  </Field>
  <Button type="submit">Submit</Button>
</Form>`

const reactHookFormSource = `const { register, handleSubmit, control } = useForm({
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
      <Input placeholder="Email" {...register('email')} />
    </Field>
    <Field label="Notes">
      <Textarea placeholder="Notes" {...register('notes')} />
    </Field>
    <Field label="Subscribe">
      <Checkbox {...register('subscribe')} />
    </Field>
    <Field label="Free">
      <Radio value="free" {...register('plan')} />
    </Field>
    <Field label="Pro">
      <Radio value="pro" {...register('plan')} />
    </Field>
    <Field label="City">
      <Select {...register('city')}>
        <option value="msk">Moscow</option>
        <option value="spb">Petersburg</option>
      </Select>
    </Field>
    <Field label="Volume">
      <Slider {...register('volume')} min={0} max={100} />
    </Field>
    <Field label="Price">
      <Controller
        name="price"
        control={control}
        render={({ field }) => (
          <Slider
            name={field.name}
            ref={field.ref}
            value={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
            min={0}
            max={100}
          />
        )}
      />
    </Field>
    <Field label="Period">
      <SegmentedControl
        items={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week' },
        ]}
        {...register('period')}
      />
    </Field>
    <Field label="Code">
      <Controller
        name="code"
        control={control}
        render={({ field }) => (
          <PinInput
            name={field.name}
            ref={field.ref}
            value={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
    </Field>
    <Field label="Alerts">
      <Switch {...register('alerts')}>Alerts</Switch>
    </Field>
    <Button type="submit">Submit</Button>
  </Form>
)`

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

function FormReactHookForm() {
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
        <Input placeholder="Email" {...register('email')} />
      </Field>
      <Field label="Notes">
        <Textarea placeholder="Notes" {...register('notes')} />
      </Field>
      <Field label="Subscribe">
        <Checkbox {...register('subscribe')} />
      </Field>
      <Field label="Free">
        <Radio value="free" {...register('plan')} />
      </Field>
      <Field label="Pro">
        <Radio value="pro" {...register('plan')} />
      </Field>
      <Field label="City">
        <Select {...register('city')}>
          <option value="msk">Moscow</option>
          <option value="spb">Petersburg</option>
        </Select>
      </Field>
      <Field label="Volume">
        <Slider {...register('volume')} min={0} max={100} />
      </Field>
      <Field label="Price">
        <Controller
          name="price"
          control={control}
          render={({ field }) => (
            <Slider
              name={field.name}
              ref={field.ref}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              min={0}
              max={100}
            />
          )}
        />
      </Field>
      <Field label="Period">
        <SegmentedControl
          items={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
          ]}
          {...register('period')}
        />
      </Field>
      <Field label="Code">
        <Controller
          name="code"
          control={control}
          render={({ field }) => (
            <PinInput
              name={field.name}
              ref={field.ref}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      </Field>
      <Field label="Alerts">
        <Switch {...register('alerts')}>Alerts</Switch>
      </Field>
      <Button type="submit">Submit</Button>
    </Form>
  )
}

const meta: Meta = {
  parameters: {
    docs: {
      description: {
        component:
          'Form is a native form wrapping a vertical Stack with gap lg; width stays with the caller and `onSubmit`, `action`, `method`, and `noValidate` pass through. The ReactHookForm story wires every control per the forms rule in docs/forms.md.',
      },
    },
  },
  title: 'Forms/Form',
}

export default meta

type Story = StoryObj

export const Default: Story = {
  render: () => (
    <Form className="max-w-md" onSubmit={(event) => event.preventDefault()}>
      <Field label="Email">
        <Input name="email" type="email" placeholder="Email" />
      </Field>
      <Field label="Notes">
        <Textarea name="notes" placeholder="Notes" />
      </Field>
      <Field label="Subscribe">
        <Checkbox name="subscribe" />
      </Field>
      <Field label="Free">
        <Radio name="plan" value="free" defaultChecked />
      </Field>
      <Field label="Pro">
        <Radio name="plan" value="pro" />
      </Field>
      <Field label="City">
        <Select name="city" defaultValue="msk">
          <option value="msk">Moscow</option>
          <option value="spb">Petersburg</option>
        </Select>
      </Field>
      <Field label="Volume">
        <Slider name="volume" defaultValue={40} min={0} max={100} />
      </Field>
      <Field label="Alerts">
        <Switch defaultChecked={false}>Alerts</Switch>
      </Field>
      <Button type="submit">Submit</Button>
    </Form>
  ),
  parameters: {
    docs: {
      source: {
        code: defaultSource,
        language: 'tsx',
      },
    },
  },
}

export const ReactHookForm: Story = {
  render: () => <FormReactHookForm />,
  parameters: {
    docs: {
      source: {
        code: reactHookFormSource,
        language: 'tsx',
      },
    },
  },
}
