import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconMapPin, IconPlane } from '@tabler/icons-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'

import { Button, Field, Form, NativeSelect, Text } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const cities = [
  { value: 'msk', label: 'Moscow' },
  { value: 'spb', label: 'Petersburg' },
  { value: 'kzn', label: 'Kazan' },
]

const meta: Meta<typeof NativeSelect> = {
  parameters: {
    docs: {
      description: {
        component:
          'NativeSelect is the native `<select>` with the shared field look and sizes. It keeps the native option menu, `register()`, `ref`, `name` and constraint validation, hides the platform arrow with `appearance-none` and draws the kit chevron inside the trailing adornment slot so text and icons never overlap.',
      },
    },
  },
  title: 'Forms/NativeSelect',
  component: NativeSelect,
  args: { 'aria-label': 'City', name: 'city', defaultValue: 'msk' },
  argTypes: {
    size: sizeControl,
    before: { control: false },
    after: { control: false },
  },
  render: (args) => (
    <NativeSelect {...args}>
      {cities.map((city) => (
        <option key={city.value} value={city.value}>
          {city.label}
        </option>
      ))}
    </NativeSelect>
  ),
}

export default meta

type Story = StoryObj<typeof NativeSelect>

export const Default: Story = {
  parameters: desc(
    'A native select with a selected option. The platform opens its own option menu; the closed control wears the kit field look with the internal chevron.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex w-full max-w-sm flex-col gap-space-2">
      <NativeSelect aria-label="Small" size="sm" defaultValue="msk">
        {cities.map((city) => (
          <option key={city.value} value={city.value}>
            {city.label}
          </option>
        ))}
      </NativeSelect>
      <NativeSelect aria-label="Medium" size="md" defaultValue="msk">
        {cities.map((city) => (
          <option key={city.value} value={city.value}>
            {city.label}
          </option>
        ))}
      </NativeSelect>
      <NativeSelect aria-label="Large" size="lg" defaultValue="msk">
        {cities.map((city) => (
          <option key={city.value} value={city.value}>
            {city.label}
          </option>
        ))}
      </NativeSelect>
    </div>
  ),
  parameters: desc(
    'Three sizes: `sm`, `md` (default), and `lg`. Height, inline padding and the reserved chevron end padding follow the size step.',
  ),
}

export const Placeholder: Story = {
  render: () => (
    <div className="w-full">
      <NativeSelect aria-label="City" defaultValue="">
        <option value="" disabled>
          Choose a city
        </option>
        {cities.map((city) => (
          <option key={city.value} value={city.value}>
            {city.label}
          </option>
        ))}
      </NativeSelect>
    </div>
  ),
  parameters: desc(
    'A disabled empty option works as the placeholder. It shows until the user picks a real option and cannot be picked again.',
  ),
}

export const Disabled: Story = {
  args: { disabled: true },
  parameters: desc(
    'A disabled select keeps its selected option, uses the disabled opacity token, and cannot be opened.',
  ),
}

export const Before: Story = {
  args: {
    'aria-label': 'City',
    name: 'city',
    defaultValue: 'msk',
    before: <IconMapPin aria-hidden="true" />,
  },
  parameters: desc(
    'The `before` slot renders a decorative leading icon inside the padding; the internal chevron stays in the trailing slot.',
  ),
}

export const After: Story = {
  args: {
    'aria-label': 'City',
    name: 'city',
    defaultValue: 'msk',
    before: <IconMapPin aria-hidden="true" />,
    after: <IconPlane aria-hidden="true" />,
  },
  parameters: desc(
    '`before` and `after` can be combined. The trailing slot reserves room for both the caller icon and the built-in chevron, so the value never overlaps either icon at any size.',
  ),
}

export const WithField: Story = {
  render: () => (
    <Field label="City" description="We ship to these cities.">
      <NativeSelect name="city" defaultValue="msk">
        {cities.map((city) => (
          <option key={city.value} value={city.value}>
            {city.label}
          </option>
        ))}
      </NativeSelect>
    </Field>
  ),
  parameters: desc(
    'Inside `Field`: the label sits above and is associated with the select through its generated id; the description is linked with `aria-describedby`.',
  ),
}

export const RegisterForm: Story = {
  render: function RegisterFormStory() {
    const { register, handleSubmit } = useForm<{ city: string }>({ defaultValues: { city: 'msk' } })
    const [submitted, setSubmitted] = useState('')
    return (
      <Form className="max-w-sm" onSubmit={handleSubmit((values) => setSubmitted(values.city))}>
        <Field label="City" description="NativeSelect works directly with register().">
          <NativeSelect {...register('city')}>
            {cities.map((city) => (
              <option key={city.value} value={city.value}>
                {city.label}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Button type="submit" size="sm">
          Submit
        </Button>
        {submitted ? <Text>Submitted: {submitted}</Text> : null}
      </Form>
    )
  },
  parameters: desc(
    'A react-hook-form `register()` example. NativeSelect stays a native select, so default values, reset and form submission keep working without a Controller.',
  ),
}
