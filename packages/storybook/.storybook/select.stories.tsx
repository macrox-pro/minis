import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconColorSwatch, IconMapPin, IconPlane } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

import { Button, Field, Form, Select, Stack, Text } from '@macrox-pro/minis'
import type { SelectOption } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const cities: SelectOption[] = [
  { value: 'msk', label: 'Moscow', description: 'Capital', icon: <IconMapPin aria-hidden="true" /> },
  { value: 'spb', label: 'Petersburg', description: 'Northern capital', icon: <IconMapPin aria-hidden="true" /> },
  { value: 'kzn', label: 'Kazan', description: 'On hold', icon: <IconMapPin aria-hidden="true" />, disabled: true },
  { value: 'ekb', label: 'Yekaterinburg', icon: <IconMapPin aria-hidden="true" /> },
  { value: 'nsk', label: 'Novosibirsk', icon: <IconMapPin aria-hidden="true" /> },
]

const meta: Meta<typeof Select> = {
  parameters: {
    docs: {
      description: {
        component:
          'Select is a custom single select with a field button by default and an inline input combobox when `editable` is true. Options support icons, descriptions, custom rows (`renderOption`), a custom button value (`renderValue`), search (`searchable`, off by default), and controlled queries. The `labels` prop overrides popup, search, empty, create, delete, and edit text. Popup lists over 50 filtered rows virtualize automatically; set `virtual={false}` to render every row. Custom options can be deleted from Manage options in the editable popup. Non-editable mode uses a non-modal desktop Popover and a mobile Sheet; editable mode always uses an anchored non-modal popup. Value is `string | null` through `value`/`defaultValue`/`onValueChange`; wire forms with `Controller`.',
      },
    },
  },
  title: 'Forms/Select',
  component: Select,
  args: { 'aria-label': 'City', options: cities, placeholder: 'Choose a city' },
  argTypes: {
    size: sizeControl,
    options: { control: false },
    before: { control: false },
    after: { control: false },
    placeholder: { control: 'text' },
  },
}

export default meta

type Story = StoryObj<typeof Select>

export const Default: Story = {
  render: (args) => (
    <div className="w-full max-w-sm">
      <Select {...args} />
    </div>
  ),
  parameters: desc(
    'The uncontrolled trigger shows the placeholder. Press it to open the listbox; focus moves to the listbox and Arrow keys, Home/End, typeahead, Enter and Space move and pick options. A selected option closes the popup and returns focus to the trigger.',
  ),
}

export const CustomLabels: Story = {
  render: () => (
    <div className="w-full max-w-sm">
      <Select
        aria-label="City"
        options={cities}
        editable
        labels={{
          dialogTitle: 'City editor',
          listbox: 'City choices',
          search: 'Filter cities',
          searchPlaceholder: 'Type a city',
          manageTitle: 'Manage saved cities',
          done: 'Finish editing',
          editOptions: 'Edit saved cities',
          getCreateLabel: (query) => `Add city ${query}`,
          getDeleteLabel: (label) => `Discard ${label}`,
        }}
      />
    </div>
  ),
  parameters: desc(
    'Per-control `labels` override the dialog and list names, search text, and editable create/manage/delete actions.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <Stack gap="sm" className="w-full max-w-sm">
      <Select aria-label="Small" size="sm" options={cities} defaultValue="msk" />
      <Select aria-label="Medium" size="md" options={cities} defaultValue="msk" />
      <Select aria-label="Large" size="lg" options={cities} defaultValue="msk" />
    </Stack>
  ),
  parameters: desc(
    'Three sizes: `sm`, `md` (default), and `lg`. The trigger, value icon and chevron follow the size tokens.',
  ),
}

export const Placeholder: Story = {
  args: { placeholder: 'Where are you going?' },
  render: (args) => (
    <div className="w-full max-w-sm">
      <Select {...args} />
    </div>
  ),
  parameters: desc('The `placeholder` renders muted while the value is `null`.'),
}

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'msk' },
  render: (args) => (
    <div className="w-full max-w-sm">
      <Select {...args} />
    </div>
  ),
  parameters: desc(
    'A disabled select keeps its value, uses the disabled opacity token and cannot open or submit a hidden input.',
  ),
}

export const Icons: Story = {
  render: () => (
    <Stack gap="sm" className="w-full max-w-sm">
      <Select
        aria-label="City"
        options={cities}
        defaultValue="msk"
        before={<IconColorSwatch aria-hidden="true" />}
        after={<IconPlane aria-hidden="true" />}
      />
      <Select
        aria-label="City"
        size="sm"
        options={cities}
        defaultValue="ekb"
        before={<IconMapPin aria-hidden="true" />}
      />
      <Select
        aria-label="City"
        size="lg"
        options={cities}
        defaultValue="spb"
        after={<IconPlane aria-hidden="true" />}
      />
    </Stack>
  ),
  parameters: desc(
    '`before` and `after` mirror the Input adornments. The trigger reserves trailing space for the caller `after` content and the built-in chevron, so the selected icon and label never overlap them.',
  ),
}

export const OptionIcons: Story = {
  render: () => (
    <div className="w-full max-w-sm">
      <Select aria-label="City" options={cities} defaultValue="kzn" />
    </div>
  ),
  parameters: desc(
    'Options carry icons and descriptions. Open the field to see the selected disabled Kazan row stay visible with a muted treatment and check; it is unavailable to pointer and keyboard selection.',
  ),
}

export const RenderProps: Story = {
  render: () => (
    <div className="w-full max-w-sm">
      <Select
        aria-label="City"
        options={cities}
        defaultValue="spb"
        renderValue={(option) => (
          <span className="font-weight-2">
            {option.label} <span className="text-muted-foreground">({option.value})</span>
          </span>
        )}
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
    '`renderValue` customizes the trigger content; `renderOption` replaces the row content and receives `{ selected, active, disabled }` for its own styling.',
  ),
}

export const Searchable: Story = {
  render: () => (
    <div className="w-full max-w-sm">
      <Select aria-label="City" options={cities} searchable placeholder="With search" empty="No city matches" />
    </div>
  ),
  parameters: desc(
    '`searchable` adds a search input with a leading icon. Focus moves to the combobox input, which owns `aria-controls` and `aria-activedescendant`; typing filters by label and the empty state shows when nothing matches.',
  ),
}

export const ControlledSearch: Story = {
  render: function ControlledSearchStory() {
    const [query, setQuery] = useState('')
    const [value, setValue] = useState<string | null>(null)
    const filtered = useMemo(
      () => cities.filter((option) => option.label.toLowerCase().includes(query.trim().toLowerCase())),
      [query],
    )
    return (
      <Stack gap="sm" className="w-full max-w-sm">
        <Select
          aria-label="City"
          options={filtered}
          searchable
          placeholder="Choose a city"
          searchValue={query}
          onSearchChange={setQuery}
          value={value}
          onValueChange={setValue}
        />
        <Text>Value: {value ?? 'none'}</Text>
      </Stack>
    )
  },
  parameters: desc(
    '`searchValue` and `onSearchChange` make the query controlled; the caller filters or loads options. Closing the popup keeps the controlled query intact.',
  ),
}

export const Editable: Story = {
  render: function EditableStory() {
    const [available, setAvailable] = useState(cities)
    const [value, setValue] = useState<string | null>('msk')
    return (
      <Stack gap="sm" className="w-full max-w-sm">
        <Select
          aria-label="City"
          name="city"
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
        />
        <Text>Remaining options: {available.map((option) => option.label).join(', ') || 'none'}</Text>
      </Stack>
    )
  },
  parameters: desc(
    '`editable` puts the text input directly in the field and keeps focus there while the listbox opens. A factory maps a trimmed query to an id, label, icon and description; created options are marked `custom: true`. Activate the visible `Create <query>` row with Enter or click. `Edit options` opens a separate custom-only list with a real `Delete option <label>` button on each row; deleting the selected custom option also clears the field value. Predefined and disabled options cannot be deleted. With `onOptionsChange`, the caller owns the next array; without it, local adds and removes persist until remount.',
  ),
}

export const EditableManageOptions: Story = {
  render: function EditableManageOptionsStory() {
    const [available, setAvailable] = useState([
      ...cities,
      { value: 'saved:river', label: 'River walk', custom: true },
      { value: 'saved:market', label: 'Market stop', custom: true },
    ])
    const [value, setValue] = useState<string | null>('saved:river')
    return (
      <Stack gap="sm" className="w-full max-w-sm">
        <Select
          aria-label="City"
          options={available}
          value={value}
          onValueChange={setValue}
          onOptionsChange={setAvailable}
          name="city"
          editable
        />
        <Text>Selected value: {value ?? 'none'}</Text>
        <Text>Remaining options: {available.map((option) => option.label).join(', ')}</Text>
      </Stack>
    )
  },
  parameters: desc(
    'Open the popup and choose `Edit options`. Only options marked `custom: true` appear in the Manage options list. Delete removes that option; deleting the selected option also commits `null`. Predefined options never appear in the manager.',
  ),
}

export const EditableUncontrolled: Story = {
  render: () => (
    <div className="w-full max-w-sm">
      <Select aria-label="City" options={cities} defaultValue="msk" editable />
    </div>
  ),
  parameters: desc(
    'Without a `createOption` factory the explicit Create action uses the trimmed query as both the value and label and marks it custom. Use `Edit options` to remove locally created values; option edits stay local until the control remounts. After Escape closes the popup, typing in the still-focused input reopens it with the new draft.',
  ),
}

export const EditableNarrow: Story = {
  globals: { viewport: 'mobile2' },
  render: () => (
    <div className="w-full max-w-sm">
      <Select aria-label="City" options={cities} defaultValue="msk" editable />
    </div>
  ),
  parameters: desc(
    'At the phone viewport the editable Select stays attached to the field in a non-modal anchored popup. Compare with Narrow, which keeps the non-editable modal Sheet.',
  ),
}

export const ManyOptions: Story = {
  render: () => {
    const many: SelectOption[] = Array.from({ length: 1_000 }, (_, index) => ({
      value: `option-${index + 1}`,
      label: `Option ${index + 1}`,
      description: index % 10 === 0 ? 'A longer description line' : undefined,
    }))
    return (
      <div className="w-full max-w-sm">
        <Select
          aria-label="Option"
          options={many}
          searchable
          defaultValue="option-1000"
          placeholder="Search 1,000 options"
        />
      </div>
    )
  },
  parameters: desc(
    'Open the field to see the popup at a selected distant row in a 1,000-option list. Rows are measured and virtualized automatically; the active descendant stays mounted while keyboard navigation moves through the list.',
  ),
}

export const Narrow: Story = {
  render: () => (
    <div className="w-full max-w-[20rem]">
      <Select aria-label="City" options={cities} placeholder="Narrow viewport" />
    </div>
  ),
  parameters: desc(
    'At narrow viewports (below 48rem) the popup opens as a modal bottom Sheet with focus trapping and safe-area padding; resize the Storybook viewport to compare it with the desktop Popover.',
  ),
}

export const ReactHookForm: Story = {
  render: function SelectFormStory() {
    const { control, handleSubmit, reset } = useForm<{ city: string | null }>({
      defaultValues: { city: 'msk' },
    })
    const [submitted, setSubmitted] = useState<string | null>(null)
    return (
      <Form className="max-w-sm" onSubmit={handleSubmit((values) => setSubmitted(values.city))}>
        <Controller
          name="city"
          control={control}
          rules={{ required: 'Choose a city' }}
          render={({ field, fieldState }) => (
            <Field
              label="City"
              description="Controller maps value, onChange, name, ref and blur."
              error={fieldState.error?.message}
            >
              <Select
                options={cities}
                name={field.name}
                ref={field.ref}
                value={field.value ?? null}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="Choose a city"
                editable
              />
            </Field>
          )}
        />
        <Stack direction="row" gap="sm">
          <Button type="submit" size="sm">
            Submit
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => reset({ city: 'spb' })}>
            Reset
          </Button>
        </Stack>
        {submitted !== null ? <Text>Submitted: {submitted ?? 'none'}</Text> : null}
      </Form>
    )
  },
  parameters: desc(
    'A react-hook-form `Controller` example using editable Select. Its `ref` targets the inline input; map `value={field.value ?? null}`, `onValueChange={field.onChange}`, `name` and `onBlur`. Hidden inputs submit only the committed value and do not provide constraint validation; use rules on the Controller.',
  ),
}
