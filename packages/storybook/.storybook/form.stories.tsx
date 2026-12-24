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
        <Field label="Alerts">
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
    <Button type="submit">Submit</Button>
  </Form>
)`

const validationSource = `const { register, handleSubmit, formState: { errors } } = useForm()

<Form className="max-w-md" onSubmit={handleSubmit(() => undefined)} noValidate>
  <Field label="Email" error={errors.email?.message}>
    <Input
      type="email"
      placeholder="Email"
      aria-invalid={errors.email ? true : undefined}
      {...register('email', { required: 'Enter your email.' })}
    />
  </Field>
  <Field label="Plan" error={errors.plan?.message}>
    <Radio value="free" {...register('plan', { required: 'Pick a plan.' })} />
  </Field>
  <Button type="submit">Submit</Button>
</Form>`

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

type ValidationValues = {
  email: string
  plan?: 'free' | 'pro'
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
          <Field label="Alerts">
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
      <Button type="submit">Submit</Button>
    </Form>
  )
}

function FormValidation() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ValidationValues>()

  return (
    <Form className="max-w-md" onSubmit={handleSubmit(() => undefined)} noValidate>
      <Field label="Email" error={errors.email?.message}>
        <Input
          type="email"
          placeholder="Email"
          aria-invalid={errors.email ? true : undefined}
          {...register('email', { required: 'Enter your email.' })}
        />
      </Field>
      <Field label="Free plan" error={errors.plan?.message}>
        <Radio value="free" {...register('plan', { required: 'Pick a plan.' })} />
      </Field>
      <Field label="Pro plan">
        <Radio value="pro" {...register('plan')} />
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
      description: {
        story:
          'A native form without a form library: every control is uncontrolled and submits through its `name`. Submit is prevented here.',
      },
      source: {
        code: defaultSource,
        language: 'tsx',
      },
    },
  },
}

export const Validation: Story = {
  render: () => <FormValidation />,
  parameters: {
    docs: {
      description: {
        story:
          'Validation with `react-hook-form` rules. Submit the empty form: each invalid field shows its message through `Field error`, the control receives `aria-invalid`, and typing a valid value clears the error.',
      },
      source: {
        code: validationSource,
        language: 'tsx',
      },
    },
  },
}

export const ReactHookForm: Story = {
  render: () => <FormReactHookForm />,
  parameters: {
    docs: {
      description: {
        story:
          'Every form control wired to `react-hook-form`: `register` on the plain native inputs (Input, Textarea, Select, Checkbox, Radio) and `Controller` on the stateful controls (Switch, Slider, SegmentedControl, PinInput), with `Field` inside `render` so each label reaches its control. The recipes live in `docs/forms.md`.',
      },
      source: {
        code: reactHookFormSource,
        language: 'tsx',
      },
    },
  },
}
