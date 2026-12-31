import type { ReactNode } from 'react'

/** One recursive TreeView item supplied by the caller. */
type TreeViewItem = {
  id: string
  label: string
  icon?: ReactNode
  disabled?: boolean
  children?: readonly TreeViewItem[]
}

/** A visible tree descriptor produced by flattening the expanded tree. */
type TreeViewVisibleItem = {
  item: TreeViewItem
  parentId: string | null
  depth: number
  branch: boolean
  expanded: boolean
}

type TreeViewParentMap = ReadonlyMap<string, string | null>

type TreeViewFocusRepairOptions = {
  focusedId: string
  currentParents: TreeViewParentMap
  previousParents: TreeViewParentMap
  visibleEnabledIds: ReadonlySet<string>
  firstEnabledId: string | null
}

function isTreeViewBranch(item: TreeViewItem): boolean {
  return item.children != null && item.children.length > 0
}

function collectVisibleTreeItems(
  items: readonly TreeViewItem[],
  expanded: ReadonlySet<string>,
  parentId: string | null,
  depth: number,
  result: TreeViewVisibleItem[],
) {
  for (const item of items) {
    const branch = isTreeViewBranch(item)
    const itemExpanded = branch && item.disabled !== true && expanded.has(item.id)
    result.push({ item, parentId, depth, branch, expanded: itemExpanded })
    if (itemExpanded && item.children != null) {
      collectVisibleTreeItems(item.children, expanded, item.id, depth + 1, result)
    }
  }
}

/** Flatten the visible part of a tree; collapsed and disabled branches are not descended. */
function flattenTreeView(items: readonly TreeViewItem[], expanded: ReadonlySet<string>): TreeViewVisibleItem[] {
  const result: TreeViewVisibleItem[] = []
  collectVisibleTreeItems(items, expanded, null, 0, result)
  return result
}

/** The parent lookup snapshot for currently rendered visible descriptors. */
function visibleTreeParents(visible: readonly TreeViewVisibleItem[]): Map<string, string | null> {
  return new Map(visible.map((entry) => [entry.item.id, entry.parentId]))
}

/**
 * Resolve an id's parent from the current visible map when present (preserving
 * an explicit null root) and from the previous visible snapshot for removed or
 * newly hidden ids.
 */
function lookupTreeViewParent(
  id: string,
  currentParents: TreeViewParentMap,
  previousParents: TreeViewParentMap,
): string | null {
  if (currentParents.has(id)) return currentParents.get(id) ?? null
  return previousParents.get(id) ?? null
}

/**
 * Choose the roving-focus repair target for a focused id that is no longer
 * visible or enabled: nearest surviving visible enabled ancestor, else the
 * first enabled visible item, else null. Parent lookup always terminates at an
 * explicit null root because the current map wins whenever it contains the id.
 */
function findTreeViewFocusRepairTarget({
  focusedId,
  currentParents,
  previousParents,
  visibleEnabledIds,
  firstEnabledId,
}: TreeViewFocusRepairOptions): string | null {
  let parent = lookupTreeViewParent(focusedId, currentParents, previousParents)
  while (parent != null) {
    if (visibleEnabledIds.has(parent)) return parent
    parent = lookupTreeViewParent(parent, currentParents, previousParents)
  }
  return firstEnabledId
}

export { findTreeViewFocusRepairTarget, flattenTreeView, lookupTreeViewParent, visibleTreeParents }
export type { TreeViewFocusRepairOptions, TreeViewItem, TreeViewParentMap, TreeViewVisibleItem }
