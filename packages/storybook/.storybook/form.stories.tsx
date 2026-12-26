import type { Meta, StoryObj } from '@storybook/react-vite'

import { Form } from '@macrox-pro/minis'
import NativeForm from '../src/forms/native'
import defaultSource from '../src/forms/native.tsx?raw'
import FormReactHookForm from '../src/forms/react-hook-form'
import reactHookFormSource from '../src/forms/react-hook-form.tsx?raw'
import FormValidation from '../src/forms/validation'
import validationSource from '../src/forms/validation.tsx?raw'
import { desc } from '../src/story'

const meta: Meta<typeof Form> = {
  component: Form,
  parameters: {
    docs: {
      description: {
        component:
          'Form is a native form wrapping a vertical Stack with gap lg; width stays with the caller and `onSubmit`, `action`, `method`, and `noValidate` pass through. See React Hook Form for native fields and controlled inputs.',
      },
    },
  },
  title: 'Forms/Form',
}

export default meta

type Story = StoryObj

export const Default: Story = {
  render: () => <NativeForm />,
  parameters: desc(
    'A native form with uncontrolled fields. Each field has a name. The example prevents navigation on submit.',
    defaultSource,
  ),
}

export const Validation: Story = {
  render: () => <FormValidation />,
  parameters: desc(
    'Submit the empty form to see the required fields. Each error appears next to its control and clears when you supply a value.',
    validationSource,
  ),
}

export const ReactHookForm: Story = {
  render: () => <FormReactHookForm />,
  parameters: desc(
    'Use `register` for native fields and `Controller` for Switch, Slider, SegmentedControl and PinInput. Place Field inside the render function to associate the label with the control.',
    reactHookFormSource,
  ),
}
