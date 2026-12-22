import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconPencil } from '@tabler/icons-react'

import { Field, Textarea } from '@macrox-pro/minis'

const meta: Meta<typeof Textarea> = {
  parameters: {
    docs: {
      description: {
        component: 'Textarea is the native textarea with the shared field look and a start-aligned adornment pair.',
      },
    },
  },
  title: 'Forms/Textarea',
  component: Textarea,
  args: { 'aria-label': 'Notes', placeholder: 'Notes', name: 'notes' },
  argTypes: {
    before: { control: false },
    after: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof Textarea>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  parameters: desc('An empty textarea. The minimum height is the lg control height; the field grows with the content.'),
}

export const Rows: Story = {
  render: () => (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Textarea aria-label="Three rows" rows={3} placeholder="Three rows" />
      <Textarea aria-label="Six rows" rows={6} placeholder="Six rows" />
    </div>
  ),
  parameters: desc(
    'The native `rows` attribute sets the visible height; the minimum height stays the lg control height.',
  ),
}

export const Filled: Story = {
  args: { defaultValue: 'Ship the order tomorrow and add a gift receipt.' },
  parameters: desc(
    'With content. Without `value` the textarea is uncontrolled, so `defaultValue` sets the initial text.',
  ),
}

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Saved notes' },
  parameters: desc(
    'A disabled textarea keeps its text, uses the disabled opacity token, and ignores focus and typing.',
  ),
}

export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: 'Read only notes' },
  parameters: desc('`readOnly` keeps the text selectable but not editable at full contrast.'),
}

export const Before: Story = {
  args: {
    'aria-label': 'Notes',
    name: 'notes',
    placeholder: 'Notes',
    before: <IconPencil aria-hidden="true" />,
  },
  parameters: desc('The `before` slot renders a leading icon aligned to the start of the first text line.'),
}

export const WithField: Story = {
  render: () => (
    <Field label="Notes" description="Visible to the warehouse team.">
      <Textarea placeholder="Notes" />
    </Field>
  ),
  parameters: desc('Inside `Field`: the label sits above and is associated with the textarea.'),
}
