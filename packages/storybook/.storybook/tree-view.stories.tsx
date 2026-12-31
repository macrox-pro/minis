import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconArchive, IconFileText, IconFolder, IconPhoto, IconTrash } from '@tabler/icons-react'

import { Surface, TreeView, type TreeViewItem } from '@macrox-pro/minis'
import { desc } from '../src/story'

const files: TreeViewItem[] = [
  {
    id: 'docs',
    label: 'Documents',
    icon: <IconFolder aria-hidden="true" />,
    children: [
      {
        id: 'projects',
        label: 'Projects',
        icon: <IconFolder aria-hidden="true" />,
        children: [
          { id: 'alpha', label: 'Alpha plan', icon: <IconFileText aria-hidden="true" /> },
          { id: 'beta', label: 'Beta plan (locked)', icon: <IconFileText aria-hidden="true" />, disabled: true },
          {
            id: 'gamma',
            label: 'Quarterly reports and archive exports for 2026',
            icon: <IconFileText aria-hidden="true" />,
          },
        ],
      },
      {
        id: 'archive',
        label: 'Archive',
        icon: <IconArchive aria-hidden="true" />,
        disabled: true,
        children: [{ id: 'old', label: 'Old exports' }],
      },
      { id: 'readme', label: 'Readme', icon: <IconFileText aria-hidden="true" /> },
    ],
  },
  {
    id: 'photos',
    label: 'Photos',
    icon: <IconPhoto aria-hidden="true" />,
    children: [
      { id: 'y2025', label: '2025', icon: <IconPhoto aria-hidden="true" /> },
      { id: 'y2026', label: '2026', icon: <IconPhoto aria-hidden="true" /> },
    ],
  },
  { id: 'trash', label: 'Trash', icon: <IconTrash aria-hidden="true" /> },
]

const meta: Meta<typeof TreeView> = {
  parameters: {
    docs: {
      description: {
        component:
          'TreeView is the Collections hierarchy component: a named `role="tree"` with nested `role="group"` branches, `role="treeitem"` rows and single selection. Roving focus follows the selected visible enabled node or the first enabled node; Up/Down skip disabled nodes and subtrees, Right opens or enters the first enabled child, Left collapses or moves to the parent, Home/End and buffered typeahead cover visible enabled nodes, disclosure click or Enter toggles a branch only, and Space/leaf Enter/label click selects. Disabled nodes are inert and disabled branches stay collapsed even in controlled expansion.',
      },
    },
  },
  title: 'Collections/TreeView',
  component: TreeView,
  argTypes: {
    items: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof TreeView>

export const Default: Story = {
  render: () => (
    <Surface className="w-full max-w-sm p-space-2">
      <TreeView
        aria-label="Files"
        items={files}
        defaultExpanded={['docs', 'projects']}
        defaultValue="readme"
        className="max-h-72"
      />
    </Surface>
  ),
  parameters: desc(
    'A nested hierarchy with folder and file icons, a selected visible row (`Readme`), a disabled leaf (`Beta plan`), a disabled collapsed branch with hidden descendants (`Archive`), and a long wrapping label (`Quarterly reports…`). Icons are decorative caller content; every row is named by its own label span. Try the disclosure versus the label with pointer, touch or keyboard, and the local scroll inside the 18rem-tall tree.',
  ),
}
