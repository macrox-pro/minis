import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconMapPin } from '@tabler/icons-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

import { Button, Field, Form, MultiSelect, Stack, Text } from '@macrox-pro/minis'
import type { SelectOption } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const cities: SelectOption[] = [
  { value: 'msk', label: 'Moscow', description: 'Capital', icon: <IconMapPin aria-hidden="true" /> },
  { value: 'spb', label: 'Petersburg', description: 'Northern capital', icon: <IconMapPin aria-hidden="true" /> },
  { value: 'kzn', label: 'Kazan', description: 'On hold', icon: <IconMapPin aria-hidden="true" />, disabled: true },
  { value: 'ekb', label: 'Yekaterinburg', icon: <IconMapPin aria-hidden="true" /> },
  { value: 'nsk', label: 'Novosibirsk', icon: <IconMapPin aria-hidden="true" /> },
]

const meta: Meta<typeof MultiSelect> = {
  parameters: {
    docs: {
      description: {
        component:
          'MultiSelect shares the accessible listbox popup core with Select. Selected values render as removable `Tag` chips inside the field by default or in a wrapping row below with `chipsPlacement="below"`. Editable mode puts an inline input combobox in the field; custom options are deleted from a separate Manage options list. Search is on by default; Backspace at the start of an empty query removes the last chip only when that option is enabled. The `labels` prop overrides popup and chip actions; `className` applies to the root field. Popup lists over 50 filtered rows virtualize automatically; set `virtual={false}` to render every row. Non-editable mode uses a desktop Popover and mobile Sheet; editable mode always uses a non-modal anchored popup.',
      },
    },
  },
  title: 'Forms/MultiSelect',
  component: MultiSelect,
  args: { 'aria-label': 'Cities', options: cities, placeholder: 'Choose cities' },
  argTypes: {
    size: sizeControl,
    options: { control: false },
    before: { control: false },
    after: { control: false },
    placeholder: { control: 'text' },
  },
}

export default meta

type Story = StoryObj<typeof MultiSelect>

export const Default: Story = {
  render: (args) => (
    <div className="w-full">
      <MultiSelect {...args} />
    </div>
  ),
  parameters: desc(
    'Pick several options: toggling keeps the popup open and chips appear in selection order. The search input is focused on open because `searchable` defaults to `true` for MultiSelect; press Backspace on an empty query to remove the last chip.',
  ),
}

export const CustomLabels: Story = {
  render: () => (
    <div className="w-full">
      <MultiSelect
        aria-label="Cities"
        options={cities}
        defaultValue={['msk']}
        clearable
        className="max-w-sm"
        labels={{
          dialogTitle: 'City selector',
          listbox: 'Available cities',
          search: 'Find cities',
          searchPlaceholder: 'Type a city',
          clearSelection: 'Clear picked cities',
          getRemoveLabel: (label) => `Remove ${label} from selection`,
        }}
      />
    </div>
  ),
  parameters: desc(
    'The labels object localizes the popup, search and selection actions. `className` styles the root field around both the trigger and chips.',
  ),
}

export const Searchable: Story = {
  render: () => (
    <div className="w-full">
      <MultiSelect
        aria-label="Cities"
        options={cities}
        searchable
        defaultValue={['msk']}
        placeholder="Search and choose"
        empty="No city matches"
      />
    </div>
  ),
  parameters: desc(
    'Searchable is the default. Typing filters the listbox and moves the active option; Enter toggles the active option, Escape closes and returns focus to the trigger.',
  ),
}

export const ManyOptions: Story = {
  render: () => {
    const many: SelectOption[] = Array.from({ length: 1_000 }, (_, index) => ({
      value: `option-${index + 1}`,
      label: `Option ${index + 1}`,
      description: index % 10 === 0 ? 'A longer description line' : undefined,
      disabled: index % 37 === 0,
    }))
    return (
      <div className="w-full max-w-sm">
        <MultiSelect
          aria-label="Option"
          options={many}
          defaultValue={['option-1000']}
          searchable={false}
          placeholder="1,000 options"
        />
      </div>
    )
  },
  parameters: desc(
    'Open the field to see a 1,000-option list that virtualizes automatically. Disabled Option 1000 remains selected, and the list starts at the first enabled row, Option 1. The listbox retains its active descendant, one-based row position and full set size while only a window of rows is mounted.',
  ),
}

export const ChipIcons: Story = {
  render: () => (
    <div className="w-full">
      <MultiSelect aria-label="Cities" options={cities} defaultValue={['msk', 'spb', 'ekb']} clearable />
    </div>
  ),
  parameters: desc(
    'Each selected option renders a `Tag` chip with its optional option icon in the Tag before slot and a real remove button named `Remove <label>` beside the label (never nested in the trigger). Chips wrap onto new lines at narrow widths.',
  ),
}

export const MinimumHeightAndWrapping: Story = {
  render: () => (
    <Stack gap="sm" className="w-full">
      <MultiSelect
        aria-label="Small cities"
        options={cities}
        defaultValue={['msk', 'spb', 'ekb', 'nsk']}
        chipsPlacement="below"
        size="sm"
      />
      <MultiSelect
        aria-label="Medium cities"
        options={cities}
        defaultValue={['msk', 'spb', 'ekb', 'nsk']}
        chipsPlacement="below"
        size="md"
      />
      <MultiSelect
        aria-label="Large cities"
        options={cities}
        defaultValue={['msk', 'spb', 'ekb', 'nsk']}
        chipsPlacement="below"
        size="lg"
      />
    </Stack>
  ),
  parameters: desc(
    'The field keeps the `sm`/`md`/`lg` minimum-height floor while selected chips wrap below it. Increase browser text zoom to check that the fields and chip row grow with content instead of clipping.',
  ),
}

export const Clearable: Story = {
  render: () => (
    <div className="w-full">
      <MultiSelect aria-label="Cities" options={cities} defaultValue={['msk', 'spb']} clearable />
    </div>
  ),
  parameters: desc(
    '`clearable` adds a `Clear selection` button beside the trigger chevron while removable values are selected and the control is enabled. It clears enabled and raw values, keeps disabled selected values and returns focus to the trigger.',
  ),
}

export const RenderProps: Story = {
  render: () => (
    <div className="w-full">
      <MultiSelect
        aria-label="Cities"
        options={cities}
        defaultValue={['msk', 'spb']}
        renderValue={(option) => <span className="font-weight-2">{option.label}</span>}
        renderOption={(option, state) => (
          <Stack direction="row" align="center" justify="between" gap="sm" className="w-full">
            <span>{option.label}</span>
            <span className="text-size-caption-1 leading-caption-1 text-muted-foreground">
              {state.selected ? 'Selected' : state.active ? 'Active' : state.disabled ? 'Disabled' : ''}
            </span>
          </Stack>
        )}
      />
    </div>
  ),
  parameters: desc(
    '`renderValue` replaces the chip label content while keeping the icon and remove button; `renderOption` replaces the option row content and receives `{ selected, active, disabled }`.',
  ),
}

export const Editable: Story = {
  render: function EditableStory() {
    const [available, setAvailable] = useState(cities)
    const [value, setValue] = useState<string[]>(['msk', 'spb'])
    return (
      <Stack gap="sm" className="w-full">
        <MultiSelect
          aria-label="Cities"
          name="cities"
          options={available}
          value={value}
          onValueChange={setValue}
          onOptionsChange={setAvailable}
          createOption={(input) => ({
            value: `city:${input.toLowerCase().replaceAll(' ', '-')}`,
            label: input,
            icon: <IconMapPin aria-hidden="true" />,
            description: 'Created option',
          })}
          editable
          clearable
        />
        <Text>Selected: {value.join(', ') || 'none'}</Text>
        <Text>Remaining options: {available.map((option) => option.label).join(', ') || 'none'}</Text>
      </Stack>
    )
  },
  parameters: desc(
    '`editable` puts a text input in the field. The factory maps a trimmed query to an id, label, icon and description; created options are marked `custom: true`. Activate `Create <query>` with Enter or click. `Edit options` opens a separate list containing only custom options, with a real `Delete option <label>` button per row. Deleting a selected custom option clears its chip and submits the remaining ordered values. Disabled options cannot be created over, selected or removed; `onOptionsChange` receives the next option array.',
  ),
}

export const EditableUncontrolled: Story = {
  render: () => (
    <div className="w-full">
      <MultiSelect
        aria-label="Cities"
        options={cities}
        defaultValue={['msk']}
        before={<IconMapPin aria-hidden="true" />}
        editable
      />
    </div>
  ),
  parameters: desc(
    'Editable without a `createOption` factory, with an `IconMapPin` `before` adornment: the explicit Create action uses the trimmed query as both value and label and marks it custom. Click the passive field surface around the input to focus it and open the listbox. Use `Edit options` to remove locally created values; local edits persist across prop identity changes until remount. After Escape closes the popup, typing in the still-focused input reopens it with the new draft.',
  ),
}

export const ChipPlacement: Story = {
  render: () => (
    <Stack gap="md" className="w-full">
      <div className="grid w-full grid-cols-1 gap-space-4 sm:grid-cols-2">
        <Field label="Inline chips">
          <MultiSelect aria-label="Inline cities" options={cities} defaultValue={['msk', 'spb', 'ekb']} />
        </Field>
        <Field label="Chips below">
          <MultiSelect
            aria-label="Cities below"
            options={cities}
            defaultValue={['msk', 'spb', 'ekb']}
            chipsPlacement="below"
          />
        </Field>
      </div>
      <Field label="Caller-owned summary">
        <MultiSelect
          aria-label="Travel destinations"
          options={cities}
          defaultValue={['msk', 'spb', 'ekb']}
          chipsPlacement="below"
          renderSummary={(count) => `${count} destinations`}
        />
      </Field>
    </Stack>
  ),
  parameters: desc(
    '`chipsPlacement` applies to editable and non-editable MultiSelect and defaults to `inline`. `below` keeps the field compact and moves removable chips into a wrapping row under it; the non-editable field shows a selected-count summary. `renderSummary` can supply caller-owned copy for localization and plural rules.',
  ),
}

export const EditableManageOptions: Story = {
  render: function EditableManageOptionsStory() {
    const [available, setAvailable] = useState([
      ...cities,
      { value: 'saved:river', label: 'River walk', custom: true },
      { value: 'saved:market', label: 'Market stop', custom: true },
    ])
    const [value, setValue] = useState<string[]>(['msk', 'saved:river'])
    return (
      <Stack gap="sm" className="w-full max-w-sm">
        <MultiSelect
          aria-label="Cities"
          options={available}
          value={value}
          onValueChange={setValue}
          onOptionsChange={setAvailable}
          name="cities"
          editable
          chipsPlacement="below"
          clearable
        />
        <Text>Selected values: {value.join(', ') || 'none'}</Text>
        <Text>Remaining options: {available.map((option) => option.label).join(', ')}</Text>
      </Stack>
    )
  },
  parameters: desc(
    'This uses the below-chip layout with one selected custom option. The normal listbox has no Delete controls; choose `Edit options` to open the custom-only manager. Deleting `River walk` also removes it from the chip row and committed hidden input values.',
  ),
}

export const EditableDisabledSelection: Story = {
  render: () => (
    <div className="w-full">
      <MultiSelect aria-label="Cities" options={cities} defaultValue={['msk', 'kzn']} editable clearable />
    </div>
  ),
  parameters: desc(
    'Kazan is selected and disabled in the chip row; open the field to see its muted, selected listbox row with a check. Its chip Remove button is disabled, empty-query Backspace keeps it selected, and Clear selection removes enabled values while retaining Kazan.',
  ),
}

export const EditableNarrow: Story = {
  globals: { viewport: 'mobile2' },
  render: () => (
    <div className="w-full">
      <MultiSelect aria-label="Cities" options={cities} defaultValue={['msk']} editable />
    </div>
  ),
  parameters: desc(
    'At the phone viewport the editable MultiSelect keeps a non-modal anchored popup and leaves focus in the field input. Compare with Narrow, which uses the non-editable modal Sheet.',
  ),
}

export const Controlled: Story = {
  render: function ControlledStory() {
    const [value, setValue] = useState<string[]>(['msk'])
    const [open, setOpen] = useState(false)
    return (
      <Stack gap="sm" className="w-full">
        <MultiSelect
          aria-label="Cities"
          options={cities}
          value={value}
          onValueChange={setValue}
          open={open}
          onOpenChange={setOpen}
          clearable
          placeholder="Choose cities"
        />
        <Text>
          Value: {value.join(', ') || 'none'} · open: {String(open)}
        </Text>
      </Stack>
    )
  },
  parameters: desc(
    'Fully controlled value and open state. Every toggle, chip remove and clear reports the next `string[]`; `onOpenChange` reports popup transitions.',
  ),
}

export const Backspace: Story = {
  render: () => (
    <div className="w-full">
      <MultiSelect aria-label="Cities" options={cities} defaultValue={['msk', 'spb', 'ekb']} />
    </div>
  ),
  parameters: desc(
    'Inside the search input with an empty query, Backspace removes the last chip if that option is enabled; with a disabled last chip it does nothing, and with text in the query it edits the text. In editable mode, Delete and Backspace stay native text-editing keys; use each chip remove button or Manage options to delete values and custom options.',
  ),
}

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => (
    <div className="w-full">
      <MultiSelect {...args} defaultValue={['msk']} clearable />
    </div>
  ),
  parameters: desc(
    'A disabled MultiSelect keeps its chips, disables the trigger and chip remove buttons, hides the clear button and omits hidden form inputs.',
  ),
}

export const Narrow: Story = {
  render: () => (
    <div className="w-full max-w-[20rem]">
      <MultiSelect
        aria-label="Cities"
        options={cities}
        defaultValue={['msk', 'spb', 'ekb']}
        placeholder="Narrow viewport"
      />
    </div>
  ),
  parameters: desc(
    'Chip fields wrap and grow at narrow widths. Below 48rem the popup opens as a modal bottom Sheet with focus trapping and safe-area padding; above it opens a Popover matching the trigger width.',
  ),
}

export const ReactHookForm: Story = {
  render: function MultiSelectFormStory() {
    const { control, handleSubmit, reset } = useForm<{ cities: string[] }>({
      defaultValues: { cities: ['msk'] },
    })
    const [submitted, setSubmitted] = useState<string[] | null>(null)
    return (
      <Form className="w-full" onSubmit={handleSubmit((values) => setSubmitted(values.cities))}>
        <Controller
          name="cities"
          control={control}
          rules={{ validate: (value) => value.length > 0 || 'Choose at least one city' }}
          render={({ field, fieldState }) => (
            <Field
              label="Cities"
              description="Controller maps array value, onChange, name, ref and blur."
              error={fieldState.error?.message}
            >
              <MultiSelect
                options={cities}
                name={field.name}
                ref={field.ref}
                value={field.value ?? []}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="Choose cities"
                clearable
                editable
              />
            </Field>
          )}
        />
        <Stack direction="row" gap="sm">
          <Button type="submit" size="sm">
            Submit
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => reset({ cities: ['spb', 'ekb'] })}>
            Reset
          </Button>
        </Stack>
        {submitted !== null ? <Text>Submitted: {submitted.join(', ') || 'none'}</Text> : null}
      </Form>
    )
  },
  parameters: desc(
    'A react-hook-form `Controller` example using editable MultiSelect. Its `ref` targets the inline input; map `value={field.value ?? []}`, `onValueChange={field.onChange}`, `name` and `onBlur`. Hidden inputs submit only committed selections in order, without constraint validation, so validation rules stay on the Controller.',
  ),
}
