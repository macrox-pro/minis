import { describe, expect, it } from 'vitest'

import { findTreeViewFocusRepairTarget, flattenTreeView, lookupTreeViewParent, visibleTreeParents } from './tree-view'
import type { TreeViewItem } from './tree-view'

const tree: TreeViewItem[] = [
  {
    id: 'b',
    label: 'B',
    children: [{ id: 'a', label: 'A', children: [{ id: 'c', label: 'C' }] }],
  },
  {
    id: 'x',
    label: 'X',
    disabled: true,
    children: [{ id: 'hidden', label: 'Hidden' }],
  },
  { id: 'd', label: 'D' },
]

describe('tree view traversal helpers', () => {
  it('flattens only visible descriptors and skips collapsed and disabled subtrees', () => {
    const visible = flattenTreeView(tree, new Set(['b', 'a', 'x']))
    expect(visible.map((entry) => entry.item.id)).toEqual(['b', 'a', 'c', 'x', 'd'])
    expect(visible.map((entry) => [entry.item.id, entry.parentId, entry.depth, entry.branch, entry.expanded])).toEqual([
      ['b', null, 0, true, true],
      ['a', 'b', 1, true, true],
      ['c', 'a', 2, false, false],
      ['x', null, 0, true, false],
      ['d', null, 0, false, false],
    ])
    expect(visibleTreeParents(visible)).toEqual(
      new Map([
        ['b', null],
        ['a', 'b'],
        ['c', 'a'],
        ['x', null],
        ['d', null],
      ]),
    )
    expect(flattenTreeView(tree, new Set()).map((entry) => entry.item.id)).toEqual(['b', 'x', 'd'])
  })

  it('resolves current parents with explicit null roots before previous snapshots', () => {
    const current = new Map<string, string | null>([
      ['a', null],
      ['d', null],
    ])
    const previous = new Map<string, string | null>([
      ['b', null],
      ['a', 'b'],
      ['c', 'a'],
      ['d', null],
    ])
    expect(lookupTreeViewParent('a', current, previous)).toBeNull()
    expect(lookupTreeViewParent('c', current, previous)).toBe('a')
    expect(lookupTreeViewParent('d', current, previous)).toBeNull()
    expect(lookupTreeViewParent('missing', current, previous)).toBeNull()
  })

  it('repairs to the nearest visible enabled ancestor or the first enabled fallback without cycling', () => {
    const previousParents = new Map<string, string | null>([
      ['b', null],
      ['a', 'b'],
      ['c', 'a'],
      ['d', null],
    ])
    const currentParents = new Map<string, string | null>([
      ['a', null],
      ['d', null],
    ])
    expect(
      findTreeViewFocusRepairTarget({
        focusedId: 'c',
        currentParents,
        previousParents,
        visibleEnabledIds: new Set(['d']),
        firstEnabledId: 'd',
      }),
    ).toBe('d')
    expect(
      findTreeViewFocusRepairTarget({
        focusedId: 'c',
        currentParents: new Map([
          ['a', null],
          ['b', 'a'],
          ['d', null],
        ]),
        previousParents,
        visibleEnabledIds: new Set(['a', 'd']),
        firstEnabledId: 'd',
      }),
    ).toBe('a')
    expect(
      findTreeViewFocusRepairTarget({
        focusedId: 'c',
        currentParents,
        previousParents,
        visibleEnabledIds: new Set(),
        firstEnabledId: null,
      }),
    ).toBeNull()
  })
})
