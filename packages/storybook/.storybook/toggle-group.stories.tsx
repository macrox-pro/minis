import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconAlignCenter, IconAlignLeft, IconAlignRight } from '@tabler/icons-react'
import { useState } from 'react'

import { Toggle, ToggleGroup } from '@macrox-pro/minis'
import { desc } from '../src/story'

const meta: Meta<typeof ToggleGroup> = {
  parameters: {
    docs: {
      description: {
        component:
          'ToggleGroup owns controlled or uncontrolled single and multiple selection. It uses a labelled group with one roving Tab stop; arrow keys move focus without selecting.',
      },
    },
  },
  title: 'Actions/ToggleGroup',
  component: ToggleGroup,
}

export default meta

type Story = StoryObj<typeof ToggleGroup>

export const Single: Story = {
  render: function SingleSelection() {
    const [value, setValue] = useState<readonly string[]>(['left'])
    return (
      <ToggleGroup value={value} onValueChange={setValue} aria-label="Text alignment">
        <Toggle value="left" aria-label="Align left">
          <IconAlignLeft aria-hidden="true" />
        </Toggle>
        <Toggle value="center" aria-label="Align center">
          <IconAlignCenter aria-hidden="true" />
        </Toggle>
        <Toggle value="right" aria-label="Align right">
          <IconAlignRight aria-hidden="true" />
        </Toggle>
      </ToggleGroup>
    )
  },
  parameters: desc(
    'Single selection accepts zero or one value. Selecting the active item clears it. The group moves focus with the arrow keys and activation changes selection.',
  ),
}

export const Multiple: Story = {
  render: () => (
    <ToggleGroup multiple defaultValue={['bold']} aria-label="Formatting">
      <Toggle value="bold">Bold</Toggle>
      <Toggle value="italic">Italic</Toggle>
      <Toggle value="underline" disabled>
        Underline
      </Toggle>
    </ToggleGroup>
  ),
  parameters: desc('Multiple selection keeps selected values in insertion order; disabled items do not activate.'),
}

export const Vertical: Story = {
  render: () => (
    <ToggleGroup orientation="vertical" defaultValue={['day']} aria-label="Calendar view">
      <Toggle value="day">Day</Toggle>
      <Toggle value="week">Week</Toggle>
      <Toggle value="month">Month</Toggle>
    </ToggleGroup>
  ),
  parameters: desc('Vertical groups use ArrowUp and ArrowDown; Home and End move to the first and last enabled item.'),
}

export const Nested: Story = {
  render: () => (
    <ToggleGroup aria-label="Toolbar selections" className="flex-col items-start gap-space-2">
      <ToggleGroup defaultValue={['left']} aria-label="Text alignment">
        <Toggle value="left">Left</Toggle>
        <Toggle value="center">Center</Toggle>
        <Toggle value="right">Right</Toggle>
      </ToggleGroup>
      <ToggleGroup multiple defaultValue={['bold']} aria-label="Text style">
        <Toggle value="bold">Bold</Toggle>
        <Toggle value="italic">Italic</Toggle>
        <Toggle value="underline">Underline</Toggle>
      </ToggleGroup>
    </ToggleGroup>
  ),
  parameters: desc(
    'Nested labelled groups keep independent selection and keyboard scopes. The outer group is a labelled container; each inner group owns its item selection and roving Tab stop.',
  ),
}

export const Disabled: Story = {
  render: () => (
    <ToggleGroup disabled defaultValue={['on']} aria-label="Disabled options">
      <Toggle value="on">On</Toggle>
      <Toggle value="off">Off</Toggle>
    </ToggleGroup>
  ),
  parameters: desc('A disabled group disables all descendant toggles and has no item Tab stop.'),
}
