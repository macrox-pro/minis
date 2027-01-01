import { fireEvent, render, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { TYPEAHEAD_RESET_MS } from '../../lib/typeahead'
import { TreeView } from './tree-view'
import type { TreeViewItem } from './tree-view'

const files: TreeViewItem[] = [
  {
    id: 'docs',
    label: 'Documents',
    icon: <span data-testid="docs-icon">D</span>,
    children: [
      {
        id: 'projects',
        label: 'Projects',
        children: [
          { id: 'alpha', label: 'Alpha' },
          { id: 'beta', label: 'Beta', disabled: true },
          { id: 'gamma', label: 'Gamma' },
        ],
      },
      {
        id: 'archive',
        label: 'Archive',
        disabled: true,
        children: [{ id: 'old', label: 'Old' }],
      },
      { id: 'readme', label: 'Readme' },
    ],
  },
  {
    id: 'photos',
    label: 'Photos',
    children: [
      { id: 'y2025', label: '2025' },
      { id: 'y2026', label: '2026' },
    ],
  },
  { id: 'trash', label: 'Trash' },
]

function itemOf(container: HTMLElement, id: string): HTMLElement | null {
  return container.querySelector<HTMLElement>(`[data-slot="tree-view-item"][data-value="${id}"]`)
}

function getItem(container: HTMLElement, id: string): HTMLElement {
  const item = itemOf(container, id)
  expect(item, `tree item ${id} should render`).not.toBeNull()
  return item as HTMLElement
}

function rowOf(item: HTMLElement): HTMLElement {
  return item.querySelector<HTMLElement>('[data-slot="tree-view-row"]') as HTMLElement
}

function disclosureOf(item: HTMLElement): HTMLElement {
  return item.querySelector<HTMLElement>('[data-slot="tree-view-disclosure"]') as HTMLElement
}

function buildItems(children: TreeViewItem[]): TreeViewItem[] {
  return files.map((item) => (item.id === 'docs' ? { ...item, children } : item))
}

describe('TreeView', () => {
  it('renders tree roles, labelled items and groups only for expanded branches', () => {
    const view = render(<TreeView aria-label="Files" items={files} defaultExpanded={['docs']} />)
    const tree = within(view.container).getByRole('tree', { name: 'Files' })
    expect(tree).toHaveAttribute('data-slot', 'tree-view')

    const docs = within(view.container).getByRole('treeitem', { name: 'Documents' })
    expect(docs).toHaveAttribute('aria-expanded', 'true')
    expect(docs).toHaveAttribute('aria-selected', 'false')
    const label = docs.querySelector('[data-slot="tree-view-label"]') as HTMLElement
    expect(docs).toHaveAttribute('aria-labelledby', label.id)
    expect(label).toHaveTextContent('Documents')
    expect(docs.querySelector('[data-slot="tree-view-icon"]')).toHaveAttribute('aria-hidden', 'true')
    expect(within(view.container).getByTestId('docs-icon')).toBeInTheDocument()

    const projects = within(view.container).getByRole('treeitem', { name: 'Projects' })
    expect(projects).toHaveAttribute('aria-expanded', 'false')
    expect(projects.querySelector('[role="group"]')).toBeNull()
    expect(docs.querySelector(':scope > [role="group"]')).not.toBeNull()
    expect(within(view.container).getByRole('treeitem', { name: 'Readme' })).not.toHaveAttribute('aria-expanded')
    const archive = within(view.container).getByRole('treeitem', { name: 'Archive' })
    expect(archive).toHaveAttribute('aria-disabled', 'true')
    expect(archive).toHaveAttribute('aria-expanded', 'false')
    expect(within(view.container).queryByRole('treeitem', { name: 'Alpha' })).toBeNull()
    expect(within(view.container).queryByRole('treeitem', { name: 'Old' })).toBeNull()
    expect(getItem(view.container, 'docs')).toHaveAttribute('data-depth', '0')
    expect(getItem(view.container, 'projects')).toHaveAttribute('data-depth', '1')
    view.unmount()

    const controlled = render(<TreeView aria-label="Controlled" items={files} expanded={['docs', 'archive']} />)
    expect(within(controlled.container).getByRole('treeitem', { name: 'Archive' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    expect(within(controlled.container).queryByRole('treeitem', { name: 'Old' })).toBeNull()
  })

  it('keeps one roving tab stop from the visible enabled selection', () => {
    const view = render(<TreeView aria-label="Files" items={files} defaultExpanded={['docs']} defaultValue="alpha" />)
    expect(itemOf(view.container, 'alpha')).toBeNull()
    expect(getItem(view.container, 'docs').tabIndex).toBe(0)
    for (const id of ['projects', 'archive', 'readme', 'photos', 'trash']) {
      expect(getItem(view.container, id).tabIndex).toBe(-1)
    }

    view.rerender(<TreeView aria-label="Files" items={files} expanded={['docs', 'projects']} value="alpha" />)
    expect(getItem(view.container, 'alpha')).toHaveAttribute('aria-selected', 'true')
    expect(getItem(view.container, 'alpha').tabIndex).toBe(0)
    expect(getItem(view.container, 'docs').tabIndex).toBe(-1)

    view.rerender(<TreeView aria-label="Files" items={files} expanded={['docs']} value="alpha" />)
    expect(itemOf(view.container, 'alpha')).toBeNull()
    expect(getItem(view.container, 'docs').tabIndex).toBe(0)
    view.unmount()

    const disabledSelected = render(
      <TreeView aria-label="Files" items={files} defaultExpanded={['docs']} defaultValue="archive" />,
    )
    const archive = getItem(disabledSelected.container, 'archive')
    expect(archive).toHaveAttribute('aria-selected', 'true')
    expect(archive).toHaveAttribute('aria-disabled', 'true')
    expect(archive.tabIndex).toBe(-1)
    expect(getItem(disabledSelected.container, 'docs').tabIndex).toBe(0)
    disabledSelected.unmount()

    const allDisabled = render(
      <TreeView
        aria-label="Disabled"
        items={[
          { id: 'a', label: 'A', disabled: true },
          { id: 'b', label: 'B', disabled: true },
        ]}
      />,
    )
    for (const item of allDisabled.container.querySelectorAll<HTMLElement>('[role="treeitem"]')) {
      expect(item.tabIndex).toBe(-1)
    }
  })

  it('separates disclosure expansion from selection with click, Enter and Space', () => {
    const onValueChange = vi.fn()
    const onExpandedChange = vi.fn()
    const { container } = render(
      <TreeView
        aria-label="Files"
        items={files}
        defaultExpanded={['docs', 'projects']}
        onValueChange={onValueChange}
        onExpandedChange={onExpandedChange}
      />,
    )
    const docs = getItem(container, 'docs')
    const projects = getItem(container, 'projects')
    const readme = getItem(container, 'readme')

    fireEvent.click(rowOf(readme))
    expect(readme).toHaveAttribute('aria-selected', 'true')
    expect(onValueChange).toHaveBeenLastCalledWith('readme')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(readme).toHaveFocus()
    expect(readme.tabIndex).toBe(0)

    fireEvent.click(disclosureOf(projects))
    expect(projects).toHaveAttribute('aria-expanded', 'false')
    expect(projects).toHaveAttribute('aria-selected', 'false')
    expect(itemOf(container, 'alpha')).toBeNull()
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onExpandedChange).toHaveBeenLastCalledWith(['docs'])
    expect(projects).toHaveFocus()

    fireEvent.keyDown(projects, { key: 'Enter' })
    expect(projects).toHaveAttribute('aria-expanded', 'true')
    expect(projects).toHaveAttribute('aria-selected', 'false')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onExpandedChange).toHaveBeenLastCalledWith(['docs', 'projects'])

    fireEvent.keyDown(projects, { key: ' ' })
    expect(projects).toHaveAttribute('aria-selected', 'true')
    expect(onValueChange).toHaveBeenLastCalledWith('projects')
    expect(projects).toHaveAttribute('aria-expanded', 'true')

    fireEvent.keyDown(readme, { key: 'Enter' })
    expect(readme).toHaveAttribute('aria-selected', 'true')
    expect(onValueChange).toHaveBeenLastCalledWith('readme')

    const calls = onValueChange.mock.calls.length
    fireEvent.click(disclosureOf(docs))
    expect(docs).toHaveAttribute('aria-expanded', 'false')
    expect(onValueChange).toHaveBeenCalledTimes(calls)
  })

  it('navigates visible enabled nodes with arrows, Home/End, Right/Left and leaf boundaries', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <TreeView
        aria-label="Files"
        items={files}
        defaultExpanded={['docs', 'projects', 'photos']}
        onValueChange={onValueChange}
      />,
    )
    const docs = getItem(container, 'docs')
    const projects = getItem(container, 'projects')

    docs.focus()
    expect(docs).toHaveFocus()
    fireEvent.keyDown(docs, { key: 'ArrowDown' })
    expect(projects).toHaveFocus()
    expect(projects.tabIndex).toBe(0)
    expect(projects).toHaveAttribute('aria-selected', 'false')
    expect(docs.tabIndex).toBe(-1)

    fireEvent.keyDown(projects, { key: 'ArrowDown' })
    expect(getItem(container, 'alpha')).toHaveFocus()
    fireEvent.keyDown(getItem(container, 'alpha'), { key: 'ArrowDown' })
    expect(getItem(container, 'gamma')).toHaveFocus()
    fireEvent.keyDown(getItem(container, 'gamma'), { key: 'ArrowUp' })
    expect(getItem(container, 'alpha')).toHaveFocus()

    fireEvent.keyDown(getItem(container, 'alpha'), { key: 'End' })
    expect(getItem(container, 'trash')).toHaveFocus()
    fireEvent.keyDown(getItem(container, 'trash'), { key: 'Home' })
    expect(docs).toHaveFocus()

    fireEvent.keyDown(docs, { key: 'ArrowRight' })
    expect(projects).toHaveFocus()
    fireEvent.keyDown(projects, { key: 'ArrowLeft' })
    expect(projects).toHaveAttribute('aria-expanded', 'false')
    expect(projects).toHaveFocus()
    expect(itemOf(container, 'alpha')).toBeNull()

    fireEvent.keyDown(projects, { key: 'ArrowRight' })
    expect(projects).toHaveAttribute('aria-expanded', 'true')
    expect(projects).toHaveFocus()
    fireEvent.keyDown(projects, { key: 'ArrowRight' })
    expect(getItem(container, 'alpha')).toHaveFocus()
    fireEvent.keyDown(getItem(container, 'alpha'), { key: 'ArrowLeft' })
    expect(projects).toHaveFocus()

    const readme = getItem(container, 'readme')
    readme.focus()
    fireEvent.keyDown(readme, { key: 'ArrowRight' })
    expect(readme).toHaveFocus()
    fireEvent.keyDown(readme, { key: 'ArrowLeft' })
    expect(docs).toHaveFocus()
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('runs buffered typeahead only over visible enabled labels and wraps', () => {
    const first = render(<TreeView aria-label="Files" items={files} defaultExpanded={['docs', 'projects', 'photos']} />)
    getItem(first.container, 'trash').focus()
    fireEvent.keyDown(getItem(first.container, 'trash'), { key: 'd' })
    expect(getItem(first.container, 'docs')).toHaveFocus()
    first.unmount()

    const second = render(
      <TreeView aria-label="Files" items={files} defaultExpanded={['docs', 'projects', 'photos']} />,
    )
    getItem(second.container, 'alpha').focus()
    fireEvent.keyDown(getItem(second.container, 'alpha'), { key: 'g' })
    expect(getItem(second.container, 'gamma')).toHaveFocus()
    second.unmount()

    const third = render(<TreeView aria-label="Files" items={files} defaultExpanded={['docs', 'projects', 'photos']} />)
    const docs = getItem(third.container, 'docs')
    docs.focus()
    fireEvent.keyDown(docs, { key: 'a' })
    expect(getItem(third.container, 'alpha')).toHaveFocus()
    fireEvent.keyDown(getItem(third.container, 'alpha'), { key: 'r' })
    expect(getItem(third.container, 'alpha')).toHaveFocus()
    third.unmount()
  })

  it('resets the typeahead buffer after the shared default window', () => {
    vi.useFakeTimers()
    try {
      const items: TreeViewItem[] = [
        { id: 'alpha', label: 'Alpha' },
        { id: 'beta', label: 'Beta' },
        { id: 'banana', label: 'Banana' },
      ]
      const merged = render(<TreeView aria-label="Fruit" items={items} />)
      const alpha = getItem(merged.container, 'alpha')
      alpha.focus()
      fireEvent.keyDown(alpha, { key: 'b' })
      expect(getItem(merged.container, 'beta')).toHaveFocus()
      vi.advanceTimersByTime(TYPEAHEAD_RESET_MS - 1)
      fireEvent.keyDown(getItem(merged.container, 'beta'), { key: 'a' })
      expect(getItem(merged.container, 'banana')).toHaveFocus()
      merged.unmount()

      const reset = render(<TreeView aria-label="Fruit" items={items} />)
      const start = getItem(reset.container, 'alpha')
      start.focus()
      fireEvent.keyDown(start, { key: 'b' })
      expect(getItem(reset.container, 'beta')).toHaveFocus()
      vi.advanceTimersByTime(TYPEAHEAD_RESET_MS)
      fireEvent.keyDown(getItem(reset.container, 'beta'), { key: 'a' })
      expect(getItem(reset.container, 'alpha')).toHaveFocus()
      reset.unmount()
    } finally {
      vi.useRealTimers()
    }
  })

  it('keeps disabled nodes and disclosure inert, including pointer and touch taps', () => {
    const onValueChange = vi.fn()
    const onExpandedChange = vi.fn()
    const { container } = render(
      <TreeView
        aria-label="Files"
        items={files}
        defaultExpanded={['docs', 'projects']}
        onValueChange={onValueChange}
        onExpandedChange={onExpandedChange}
      />,
    )
    const archive = getItem(container, 'archive')
    expect(archive).toHaveAttribute('aria-disabled', 'true')
    expect(archive.tabIndex).toBe(-1)
    expect(rowOf(archive)).toHaveClass('cursor-not-allowed', 'opacity-disabled')
    expect(rowOf(archive).className).not.toContain('hover:bg-secondary')
    fireEvent.pointerDown(rowOf(archive), { pointerType: 'touch' })
    fireEvent.click(rowOf(archive))
    fireEvent.click(disclosureOf(archive))
    fireEvent.keyDown(archive, { key: ' ' })
    fireEvent.keyDown(archive, { key: 'Enter' })
    fireEvent.keyDown(archive, { key: 'ArrowRight' })
    expect(onValueChange).not.toHaveBeenCalled()
    expect(onExpandedChange).not.toHaveBeenCalled()
    expect(itemOf(container, 'old')).toBeNull()

    const beta = getItem(container, 'beta')
    expect(beta).toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(rowOf(beta))
    expect(onValueChange).not.toHaveBeenCalled()

    const docs = getItem(container, 'docs')
    fireEvent.pointerDown(disclosureOf(docs), { pointerType: 'touch' })
    fireEvent.click(disclosureOf(docs))
    expect(docs).toHaveAttribute('aria-expanded', 'false')
    expect(onExpandedChange).toHaveBeenLastCalledWith(['projects'])
    fireEvent.pointerDown(rowOf(docs), { pointerType: 'touch' })
    fireEvent.click(rowOf(docs))
    expect(docs).toHaveAttribute('aria-selected', 'true')
    expect(onValueChange).toHaveBeenLastCalledWith('docs')
  })

  it('honors controlled expanded and selection without optimistic updates', () => {
    const onExpandedChange = vi.fn()
    const onValueChange = vi.fn()
    const view = render(
      <TreeView
        aria-label="Files"
        items={files}
        expanded={['docs', 'projects', 'archive']}
        value="alpha"
        onExpandedChange={onExpandedChange}
        onValueChange={onValueChange}
      />,
    )
    const { container } = view
    expect(getItem(container, 'archive')).toHaveAttribute('aria-expanded', 'false')
    expect(itemOf(container, 'old')).toBeNull()
    expect(getItem(container, 'alpha')).toHaveAttribute('aria-selected', 'true')
    expect(getItem(container, 'alpha').tabIndex).toBe(0)

    fireEvent.click(rowOf(getItem(container, 'readme')))
    expect(onValueChange).toHaveBeenLastCalledWith('readme')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(getItem(container, 'alpha')).toHaveAttribute('aria-selected', 'true')
    expect(getItem(container, 'readme')).toHaveAttribute('aria-selected', 'false')

    fireEvent.click(disclosureOf(getItem(container, 'projects')))
    expect(onExpandedChange).toHaveBeenLastCalledWith(['docs', 'archive'])
    expect(getItem(container, 'projects')).toHaveAttribute('aria-expanded', 'true')

    view.rerender(
      <TreeView
        aria-label="Files"
        items={files}
        expanded={['docs']}
        value="readme"
        onExpandedChange={onExpandedChange}
        onValueChange={onValueChange}
      />,
    )
    expect(itemOf(container, 'alpha')).toBeNull()
    expect(getItem(container, 'readme')).toHaveAttribute('aria-selected', 'true')
    expect(getItem(container, 'projects')).toHaveFocus()
    expect(getItem(container, 'projects').tabIndex).toBe(0)

    const selectedView = render(<TreeView aria-label="Selected" items={files} expanded={['docs']} value="readme" />)
    expect(getItem(selectedView.container, 'readme')).toHaveAttribute('aria-selected', 'true')
    expect(getItem(selectedView.container, 'readme').tabIndex).toBe(0)
  })

  it('repairs focus to an enabled sibling after reparenting, removal and disabled root without cycling', () => {
    const previousItems: TreeViewItem[] = [
      { id: 'b', label: 'B', children: [{ id: 'a', label: 'A', children: [{ id: 'c', label: 'C' }] }] },
      { id: 'd', label: 'D' },
    ]
    const nextItems: TreeViewItem[] = [
      { id: 'a', label: 'A', disabled: true, children: [{ id: 'b', label: 'B' }] },
      { id: 'd', label: 'D' },
    ]
    const onValueChange = vi.fn()
    const view = render(
      <TreeView
        aria-label="Files"
        items={previousItems}
        expanded={['b', 'a']}
        value="c"
        onValueChange={onValueChange}
      />,
    )
    getItem(view.container, 'c').focus()
    expect(getItem(view.container, 'c')).toHaveFocus()
    expect(getItem(view.container, 'c')).toHaveAttribute('aria-selected', 'true')

    view.rerender(
      <TreeView aria-label="Files" items={nextItems} expanded={['b', 'a']} value="c" onValueChange={onValueChange} />,
    )
    expect(itemOf(view.container, 'c')).toBeNull()
    expect(itemOf(view.container, 'b')).toBeNull()
    expect(getItem(view.container, 'a')).toHaveAttribute('aria-expanded', 'false')
    expect(getItem(view.container, 'a')).toHaveAttribute('aria-disabled', 'true')
    expect(getItem(view.container, 'd')).toHaveFocus()
    expect(getItem(view.container, 'd').tabIndex).toBe(0)
    expect(onValueChange).not.toHaveBeenCalled()
    expect(view.container.querySelectorAll('[role="treeitem"][aria-selected="true"]')).toHaveLength(0)

    view.rerender(
      <TreeView
        aria-label="Files"
        items={previousItems}
        expanded={['b', 'a']}
        value="c"
        onValueChange={onValueChange}
      />,
    )
    expect(getItem(view.container, 'c')).toHaveAttribute('aria-selected', 'true')
    expect(onValueChange).not.toHaveBeenCalled()
    view.unmount()

    const external = document.createElement('button')
    document.body.append(external)
    const externalView = render(
      <TreeView
        aria-label="Files"
        items={previousItems}
        expanded={['b', 'a']}
        value="c"
        onValueChange={onValueChange}
      />,
    )
    getItem(externalView.container, 'c').focus()
    external.focus()
    expect(external).toHaveFocus()
    externalView.rerender(
      <TreeView aria-label="Files" items={nextItems} expanded={['b', 'a']} value="c" onValueChange={onValueChange} />,
    )
    expect(external).toHaveFocus()
    expect(onValueChange).not.toHaveBeenCalled()
    externalView.unmount()
    external.remove()
  })

  it('repairs focus on reorder, collapse and removal without stealing external focus', () => {
    const view = render(<TreeView aria-label="Files" items={files} defaultExpanded={['docs', 'projects']} />)
    const { container } = view
    const docsChildren = files[0]!.children!
    const reordered = buildItems([docsChildren[2]!, docsChildren[0]!, docsChildren[1]!])
    getItem(container, 'alpha').focus()
    expect(getItem(container, 'alpha')).toHaveFocus()

    view.rerender(<TreeView aria-label="Files" items={reordered} defaultExpanded={['docs', 'projects']} />)
    expect(getItem(container, 'alpha')).toHaveFocus()
    expect(getItem(container, 'alpha').tabIndex).toBe(0)

    view.rerender(<TreeView aria-label="Files" items={reordered} expanded={['docs']} />)
    expect(getItem(container, 'projects')).toHaveFocus()
    expect(getItem(container, 'projects').tabIndex).toBe(0)

    const withoutProjects = buildItems(docsChildren.filter((child) => child.id !== 'projects'))
    view.rerender(<TreeView aria-label="Files" items={withoutProjects} expanded={['docs']} />)
    expect(getItem(container, 'docs')).toHaveFocus()
    expect(getItem(container, 'docs').tabIndex).toBe(0)

    const withoutDocs = files.filter((item) => item.id !== 'docs')
    view.rerender(<TreeView aria-label="Files" items={withoutDocs} expanded={['docs']} />)
    expect(getItem(container, 'photos')).toHaveFocus()
    expect(getItem(container, 'photos').tabIndex).toBe(0)

    view.rerender(<TreeView aria-label="Files" items={withoutDocs} expanded={['photos']} />)
    getItem(container, 'y2025').focus()
    expect(getItem(container, 'y2025')).toHaveFocus()
    const outside = document.createElement('button')
    document.body.append(outside)
    outside.focus()
    expect(outside).toHaveFocus()
    view.rerender(<TreeView aria-label="Files" items={withoutDocs} expanded={[]} />)
    expect(outside).toHaveFocus()
    outside.remove()
  })
})
