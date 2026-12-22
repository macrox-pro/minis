import type { Meta, StoryObj } from '@storybook/react-vite'
import { Controller, useForm } from 'react-hook-form'

import { Button, Checkbox, Field, Input, Radio, Select, Slider, Switch, Textarea } from '@macrox-pro/minis'

const defaultSource = `<form className="flex max-w-md flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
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
    <Slider name="volume" defaultValue="40" />
  </Field>
  <Field label="Alerts">
    <Switch defaultChecked={false}>Alerts</Switch>
  </Field>
  <Button type="submit">Submit</Button>
</form>`

const reactHookFormSource = `const { register, handleSubmit, control } = useForm({
  defaultValues: {
    email: '',
    notes: '',
    subscribe: false,
    plan: 'free',
    city: 'msk',
    volume: '40',
    alerts: false,
  },
})

return (
  <form className="flex max-w-md flex-col gap-4" onSubmit={handleSubmit(() => undefined)}>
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
      <Slider {...register('volume')} />
    </Field>
    <Field label="Alerts">
      <Controller
        name="alerts"
        control={control}
        render={({ field }) => (
          <Switch checked={field.value} onCheckedChange={field.onChange}>
            Alerts
          </Switch>
        )}
      />
    </Field>
    <Button type="submit">Submit</Button>
  </form>
)`

type FormValues = {
  email: string
  notes: string
  subscribe: boolean
  plan: 'free' | 'pro'
  city: string
  volume: string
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
      volume: '40',
      alerts: false,
    },
  })

  return (
    <form className="flex max-w-md flex-col gap-4" onSubmit={handleSubmit(() => undefined)}>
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
        <Slider {...register('volume')} />
      </Field>
      <Field label="Alerts">
        <Controller
          name="alerts"
          control={control}
          render={({ field }) => (
            <Switch checked={field.value} onCheckedChange={field.onChange}>
              Alerts
            </Switch>
          )}
        />
      </Field>
      <Button type="submit">Submit</Button>
    </form>
  )
}

const meta: Meta = {
  title: 'Forms/Form',
}

export default meta

type Story = StoryObj

export const Default: Story = {
  render: () => (
    <form className="flex max-w-md flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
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
        <Slider name="volume" defaultValue="40" />
      </Field>
      <Field label="Alerts">
        <Switch defaultChecked={false}>Alerts</Switch>
      </Field>
      <Button type="submit">Submit</Button>
    </form>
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
