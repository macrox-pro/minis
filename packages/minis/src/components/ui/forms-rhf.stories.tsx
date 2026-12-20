import type { Meta, StoryObj } from '@storybook/react-vite'
import { Controller, useForm } from 'react-hook-form'

import { Button } from './button'
import { Checkbox } from './checkbox'
import { Field } from './field'
import { Input } from './input'
import { Radio } from './radio'
import { Select } from './select'
import { Slider } from './slider'
import { Switch } from './switch'
import { Textarea } from './textarea'

type FormValues = {
  email: string
  notes: string
  subscribe: boolean
  plan: 'free' | 'pro'
  city: string
  volume: string
  alerts: boolean
}

function FormsRhfDemo() {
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
      <Field>
        <Input aria-label="Email" placeholder="Email" {...register('email')} />
      </Field>
      <Field>
        <Textarea aria-label="Notes" placeholder="Notes" {...register('notes')} />
      </Field>
      <Field>
        <Checkbox aria-label="Subscribe" {...register('subscribe')} />
      </Field>
      <Field>
        <Radio aria-label="Free" value="free" {...register('plan')} />
        <Radio aria-label="Pro" value="pro" {...register('plan')} />
      </Field>
      <Field>
        <Select aria-label="City" {...register('city')}>
          <option value="msk">Moscow</option>
          <option value="spb">Petersburg</option>
        </Select>
      </Field>
      <Field>
        <Slider aria-label="Volume" {...register('volume')} />
      </Field>
      <Field>
        <Controller
          name="alerts"
          control={control}
          render={({ field }) => <Switch aria-label="Alerts" checked={field.value} onCheckedChange={field.onChange} />}
        />
      </Field>
      <Button type="submit">Submit</Button>
    </form>
  )
}

const meta: Meta<typeof FormsRhfDemo> = {
  title: 'Forms/ReactHookForm',
  component: FormsRhfDemo,
}

export default meta

type Story = StoryObj<typeof FormsRhfDemo>

export const Register: Story = {}
