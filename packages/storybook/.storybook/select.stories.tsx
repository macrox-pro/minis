import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconMapPin } from '@tabler/icons-react'

import { Field, Select } from '@macrox-pro/minis'

const options = (
  <>
    <option value="msk">Moscow</option>
    <option value="spb">Petersburg</option>
    <option value="kzn">Kazan</option>
  </>
)

const meta: Meta<typeof Select> = {
  parameters: {
    docs: {
      description: {
        component:
          'Select is the native select with the shared field look and sizes. It keeps the focusable ref and takes `before` and `after` adornments.',
      },
    },
  },
  title: 'Forms/Select',
  component: Select,
  args: { 'aria-label': 'City', name: 'city', defaultValue: 'msk' },
  argTypes: {
    before: { control: false },
    after: { control: false },
  },
  render: (args) => <Select {...args}>{options}</Select>,
}

export default meta

type Story = StoryObj<typeof Select>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  parameters: desc(
    'A native select with a selected option. The platform opens its own option menu; the closed control wears the kit field look.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Select aria-label="Small" size="sm" defaultValue="msk">
        {options}
      </Select>
      <Select aria-label="Medium" size="md" defaultValue="msk">
        {options}
      </Select>
      <Select aria-label="Large" size="lg" defaultValue="msk">
        {options}
      </Select>
    </div>
  ),
  parameters: desc('Three sizes: `sm`, `md` (default), and `lg`. Height and inline padding follow the size step.'),
}

export const Placeholder: Story = {
  render: () => (
    <Select aria-label="City" defaultValue="" className="w-full max-w-sm">
      <option value="" disabled>
        Choose a city
      </option>
      <option value="msk">Moscow</option>
      <option value="spb">Petersburg</option>
    </Select>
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
  parameters: desc('The `before` slot renders a leading icon inside the padding; the native arrow stays on the right.'),
}

export const WithField: Story = {
  render: () => (
    <Field label="City" description="We ship to these cities.">
      <Select defaultValue="msk">
        <option value="msk">Moscow</option>
        <option value="spb">Petersburg</option>
      </Select>
    </Field>
  ),
  parameters: desc('Inside `Field`: the label sits above and is associated with the select through its generated id.'),
}
