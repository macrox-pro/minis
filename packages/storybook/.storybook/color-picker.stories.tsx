import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

import { Button, ColorPicker, Field, Form, Stack, Text } from '@macrox-pro/minis'
import { desc } from '../src/story'

const meta: Meta<typeof ColorPicker> = {
  parameters: {
    docs: {
      description: {
        component:
          'ColorPicker is an opaque sRGB `#RRGGBB` field in Forms: a named Button trigger with a decorative swatch and canonical uppercase hex, opening a responsive FieldPopup editor (Popover at or above 48rem, bottom Sheet below). The `dialogTitle` and `labels` props override the trigger, channel, helper, error, and Done strings. The editor offers the native Pick color shortcut, visibly labelled Red/Green/Blue native range Sliders (0-255, step 1), a Hex Input with independent hint/error state, and Done. Valid edits commit immediately once; invalid hex stays as an editable draft with `aria-invalid` and is discarded on blur or close; the editor resets FieldContext so the outer Field id, description and error apply only to the trigger. One hidden named input submits the canonical uppercase value unless disabled.',
      },
    },
  },
  title: 'Forms/ColorPicker',
  component: ColorPicker,
}

export default meta

type Story = StoryObj<typeof ColorPicker>

function ControlledExample() {
  const [value, setValue] = useState('#2563EB')
  return (
    <Field label="Accent color" description="Controlled value; the swatch and canonical hex text stay in sync.">
      <ColorPicker name="accent" value={value} onValueChange={setValue} />
    </Field>
  )
}

function ControllerExample() {
  const { control, handleSubmit } = useForm<{ accent: string }>({
    defaultValues: { accent: '#7C3AED' },
  })
  const [submitted, setSubmitted] = useState<string | null>(null)
  const [current, setCurrent] = useState('#7C3AED')
  return (
    <Form
      className="max-w-sm"
      onSubmit={handleSubmit((values) => {
        setSubmitted(values.accent)
      })}
    >
      <Controller
        name="accent"
        control={control}
        render={({ field }) => (
          <Field
            label="Controller color"
            description="Controller maps value, onValueChange, name and ref; the hidden input submits the canonical uppercase value."
          >
            <ColorPicker
              ref={field.ref}
              name={field.name}
              value={field.value}
              onValueChange={(next: string) => {
                field.onChange(next)
                setCurrent(next)
              }}
              onBlur={field.onBlur}
            />
          </Field>
        )}
      />
      <Stack direction="row" gap="sm" align="center">
        <Button type="submit" size="sm">
          Submit
        </Button>
        <Text>{`Current ${current}`}</Text>
      </Stack>
      {submitted != null ? <Text>{`Submitted ${submitted}`}</Text> : null}
    </Form>
  )
}

export const Default: Story = {
  render: () => (
    <Stack gap="lg" className="max-w-sm">
      <ControlledExample />
      <Field label="Invalid field color" error="Choose a color.">
        <ColorPicker name="required" defaultValue="#DC2626" />
      </Field>
      <Field
        label="Disabled color"
        description="Disabled closes an open editor and excludes the hidden input from submission."
      >
        <ColorPicker name="disabled-accent" defaultValue="#16A34A" disabled />
      </Field>
      <ControllerExample />
    </Stack>
  ),
  parameters: desc(
    'One consolidated example: a controlled default with live swatch and hex; a Field with an outer error so the trigger is marked `aria-invalid` while the editor controls stay independent; a disabled field; and a React Hook Form Controller form with the hidden named input. Open the editor, try the native Pick color shortcut, the three RGB sliders, valid and invalid hex drafts (the invalid draft keeps `aria-invalid` with its hint/error and is discarded on blur or close), and Done; focused controls and the popup follow the shared FieldPopup focus-return contract.',
  ),
}

export const CustomLabels: Story = {
  render: () => (
    <div className="max-w-sm">
      <ColorPicker
        defaultValue="#2563EB"
        dialogTitle="Color controls"
        labels={{
          pickColor: 'Choose a color',
          red: 'Red channel',
          green: 'Green channel',
          blue: 'Blue channel',
          hex: 'Hex code',
          hexDescription: 'Six digits, optional #',
          hexError: 'Enter six hexadecimal digits',
          done: 'Finish color editing',
        }}
      />
    </div>
  ),
  parameters: desc('The dialog name and editor labels are overridable on an individual ColorPicker.'),
}
