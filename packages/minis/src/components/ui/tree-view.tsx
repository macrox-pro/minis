import { useMergeRefs } from '@floating-ui/react'
import type { ComponentProps, KeyboardEvent, ReactNode } from 'react'
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { findTreeViewFocusRepairTarget, flattenTreeView, visibleTreeParents } from '../../lib/tree-view'
import type { TreeViewItem, TreeViewVisibleItem } from '../../lib/tree-view'
import { DEFAULT_TIMING, normalizeTimingMs } from '../../lib/timing'
import { ChevronDownIcon } from './icons'
import { List } from './list'

const treeViewRecipe = defineVariants({
  slots: {
    root: 'gap-space-1 overflow-auto',
    item: 'min-w-0 list-none outline-none',
    row: 'flex min-h-control-md w-full min-w-0 cursor-pointer items-center gap-space-2 rounded-control px-space-2 text-start text-size-body leading-text text-foreground select-none group-focus-visible:ring-2 group-focus-visible:ring-ring',
    spacer: 'inline-flex size-control-sm shrink-0',
    chevron:
      'inline-flex size-control-sm shrink-0 items-center justify-center rounded-control text-muted-foreground [&_svg]:size-icon-sm',
    icon: 'inline-flex shrink-0 items-center justify-center text-muted-foreground',
    label: 'min-w-0 flex-1 text-start break-words',
    group: 'ms-space-4 gap-space-1',
  },
  variants: {
    selected: {
      true: { row: 'bg-secondary' },
      false: {},
    },
    disabled: {
      true: { row: 'cursor-not-allowed opacity-disabled' },
      false: { row: 'hover:bg-secondary' },
    },
    open: {
      true: { chevron: 'rotate-0' },
      false: { chevron: '-rotate-90' },
    },
  },
  defaultVariants: { selected: false, disabled: false, open: false },
})

const treeViewVariants = tv(treeViewRecipe)

type TreeViewProps = Omit<ComponentProps<'ul'>, 'children' | 'defaultValue' | 'onChange'> & {
  items: readonly TreeViewItem[]
  expanded?: readonly string[]
  defaultExpanded?: readonly string[]
  onExpandedChange?: (expanded: readonly string[]) => void
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  /** Typeahead buffer reset in milliseconds; zero makes each key a fresh search. */
  typeaheadDelay?: number
}

/**
 * A hierarchical tree with expand/collapse, single selection and WAI-ARIA tree
 * keyboard navigation. Rows are owned by TreeView (not Cell); branches render a
 * nested `role="group"` list and disabled branches stay collapsed with their
 * subtrees skipped.
 */
function TreeView({
  items,
  expanded,
  defaultExpanded,
  onExpandedChange,
  value,
  defaultValue,
  onValueChange,
  typeaheadDelay,
  className,
  ref,
  onBlur,
  ...props
}: TreeViewProps) {
  const [expandedState, setExpanded] = useControllableState<readonly string[]>({
    value: expanded,
    defaultValue: defaultExpanded ?? [],
    onChange: onExpandedChange,
  })
  const [selectedValue, setSelectedValue] = useControllableState<string | null>({
    value,
    defaultValue: defaultValue ?? null,
    onChange: onValueChange,
  })
  const [focusedId, setFocusedId] = useState<string | null>(null)
  const expandedSet = useMemo(() => new Set(expandedState), [expandedState])
  const flat = useMemo(() => flattenTreeView(items, expandedSet), [expandedSet, items])
  const parents = useMemo(() => visibleTreeParents(flat), [flat])
  const visibleEnabled = useMemo(() => flat.filter((node) => node.item.disabled !== true), [flat])
  const visibleEnabledIds = useMemo(() => new Set(visibleEnabled.map((node) => node.item.id)), [visibleEnabled])
  const visibleById = useMemo(() => new Map(flat.map((node) => [node.item.id, node])), [flat])
  const selectedVisibleEnabled =
    selectedValue != null && visibleEnabledIds.has(selectedValue) ? selectedValue : undefined
  const activeId =
    focusedId != null && visibleEnabledIds.has(focusedId)
      ? focusedId
      : (selectedVisibleEnabled ?? visibleEnabled[0]?.item.id ?? null)
  const treeId = useId()
  const labelIds = new Map(flat.map((node, index) => [node.item.id, `${treeId}-label-${index}`]))
  const rootSlots = treeViewVariants({})

  const treeRef = useRef<HTMLUListElement>(null)
  const mergedTreeRef = useMergeRefs([treeRef, ref])
  const resetDelay = normalizeTimingMs(typeaheadDelay, DEFAULT_TIMING.typeahead.treeView)
  const nodeRefs = useRef(new Map<string, HTMLLIElement>())
  const parentMapRef = useRef(new Map<string, string | null>())
  const treeHadFocusRef = useRef(false)
  const typeaheadRef = useRef({ buffer: '', at: 0 })

  const focusNode = useCallback((id: string) => {
    setFocusedId(id)
    nodeRefs.current.get(id)?.focus({ preventScroll: true })
  }, [])

  const clearTypeahead = useCallback(() => {
    typeaheadRef.current = { buffer: '', at: 0 }
  }, [])

  useEffect(() => () => clearTypeahead(), [clearTypeahead])

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const tree = treeRef.current
      if (tree != null && event.target instanceof Node && !tree.contains(event.target)) {
        treeHadFocusRef.current = false
        clearTypeahead()
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [clearTypeahead])

  // Keep one roving tab stop and repair focus when the focused node is hidden,
  // removed or reordered while focus still belongs to the tree.
  useLayoutEffect(() => {
    const active = document.activeElement
    const activeIsBody = active == null || active === document.body || active === document.documentElement
    if (focusedId != null && !visibleEnabledIds.has(focusedId)) {
      const repaired = findTreeViewFocusRepairTarget({
        focusedId,
        currentParents: parents,
        previousParents: parentMapRef.current,
        visibleEnabledIds,
        firstEnabledId: visibleEnabled[0]?.item.id ?? null,
      })
      setFocusedId(repaired)
      if (repaired != null && treeHadFocusRef.current && activeIsBody) focusNode(repaired)
    } else if (focusedId != null && treeHadFocusRef.current && activeIsBody) {
      focusNode(focusedId)
    }
    parentMapRef.current = parents
  }, [focusedId, focusNode, parents, visibleEnabled, visibleEnabledIds])

  function toggleExpanded(id: string, open?: boolean) {
    setExpanded((previous) => {
      const isOpen = previous.includes(id)
      const nextOpen = open ?? !isOpen
      if (nextOpen === isOpen) return previous
      if (!nextOpen) clearTypeahead()
      return nextOpen ? [...previous, id] : previous.filter((entry) => entry !== id)
    })
  }

  function selectNode(item: TreeViewItem) {
    if (item.disabled === true) return
    setSelectedValue(item.id)
  }

  function handleTypeahead(event: KeyboardEvent<HTMLLIElement>) {
    const key = event.key
    if (key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return
    const now = Date.now()
    const state = typeaheadRef.current
    const buffer =
      resetDelay === 0 || now - state.at >= resetDelay ? key.toLowerCase() : state.buffer + key.toLowerCase()
    typeaheadRef.current = { buffer, at: now }
    const query = buffer
    const currentIndex = visibleEnabled.findIndex((node) => node.item.id === activeId)
    const ordered =
      currentIndex < 0
        ? visibleEnabled
        : query.length === 1
          ? [...visibleEnabled.slice(currentIndex + 1), ...visibleEnabled.slice(0, currentIndex + 1)]
          : [...visibleEnabled.slice(currentIndex), ...visibleEnabled.slice(0, currentIndex)]
    const match = ordered.find((node) => node.item.label.toLowerCase().startsWith(query))
    if (match != null) {
      event.preventDefault()
      focusNode(match.item.id)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLLIElement>, node: TreeViewVisibleItem) {
    if (event.target !== event.currentTarget || event.defaultPrevented || node.item.disabled === true) return
    const index = visibleEnabled.findIndex((entry) => entry.item.id === node.item.id)
    const focusAt = (target: TreeViewVisibleItem | undefined) => {
      if (target == null) return
      event.preventDefault()
      if (target.item.id !== activeId) focusNode(target.item.id)
    }
    if (event.key === 'ArrowDown') {
      focusAt(visibleEnabled[Math.min(visibleEnabled.length - 1, Math.max(0, index + 1))])
      return
    }
    if (event.key === 'ArrowUp') {
      focusAt(visibleEnabled[Math.max(0, index - 1)])
      return
    }
    if (event.key === 'Home') {
      focusAt(visibleEnabled[0])
      return
    }
    if (event.key === 'End') {
      focusAt(visibleEnabled[visibleEnabled.length - 1])
      return
    }
    if (event.key === 'ArrowRight') {
      if (!node.branch) return
      event.preventDefault()
      if (!node.expanded) {
        toggleExpanded(node.item.id, true)
        return
      }
      const child = node.item.children?.find((candidate) => candidate.disabled !== true)
      if (child != null) focusNode(child.id)
      return
    }
    if (event.key === 'ArrowLeft') {
      if (node.branch && node.expanded) {
        event.preventDefault()
        toggleExpanded(node.item.id, false)
        return
      }
      if (node.parentId != null) {
        const parentNode = visibleById.get(node.parentId)
        if (parentNode != null && parentNode.item.disabled !== true) {
          event.preventDefault()
          focusNode(parentNode.item.id)
        }
      }
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      if (node.branch) toggleExpanded(node.item.id)
      else selectNode(node.item)
      return
    }
    if (event.key === ' ') {
      event.preventDefault()
      selectNode(node.item)
      return
    }
    handleTypeahead(event)
  }

  function renderLevel(startIndex: number, depth: number): { nodes: ReactNode[]; nextIndex: number } {
    const rendered: ReactNode[] = []
    let index = startIndex
    while (index < flat.length) {
      const node = flat[index]
      if (node == null || node.depth !== depth) break
      index += 1
      const item = node.item
      const disabled = item.disabled === true
      const selected = selectedValue === item.id
      const isRoving = !disabled && activeId === item.id
      const labelId = labelIds.get(item.id) ?? `${treeId}-label`
      const itemSlots = treeViewVariants({ selected, disabled, open: node.expanded })
      let children: ReactNode[] | null = null
      if (node.branch && node.expanded) {
        const renderedChildren = renderLevel(index, depth + 1)
        children = renderedChildren.nodes
        index = renderedChildren.nextIndex
      }
      rendered.push(
        <li
          key={item.id}
          ref={(element) => {
            if (element == null) nodeRefs.current.delete(item.id)
            else nodeRefs.current.set(item.id, element)
          }}
          role="treeitem"
          data-slot="tree-view-item"
          data-depth={node.depth}
          data-value={item.id}
          aria-labelledby={labelId}
          aria-expanded={node.branch ? node.expanded : undefined}
          aria-selected={selected}
          aria-disabled={disabled ? 'true' : undefined}
          tabIndex={disabled ? -1 : isRoving ? 0 : -1}
          className={itemSlots.item()}
          onFocus={(event) => {
            if (event.target !== event.currentTarget) return
            treeHadFocusRef.current = true
            setFocusedId(item.id)
          }}
          onKeyDown={(event) => handleKeyDown(event, node)}
        >
          <span
            data-slot="tree-view-row"
            className={itemSlots.row()}
            onClick={(event) => {
              if (disabled || event.defaultPrevented) return
              focusNode(item.id)
              selectNode(item)
            }}
          >
            {node.branch ? (
              <span
                data-slot="tree-view-disclosure"
                aria-hidden="true"
                className={itemSlots.chevron()}
                onClick={(event) => {
                  event.stopPropagation()
                  if (disabled) return
                  focusNode(item.id)
                  toggleExpanded(item.id, !node.expanded)
                }}
              >
                <ChevronDownIcon />
              </span>
            ) : (
              <span data-slot="tree-view-spacer" aria-hidden="true" className={itemSlots.spacer()} />
            )}
            {item.icon != null ? (
              <span data-slot="tree-view-icon" aria-hidden="true" className={itemSlots.icon()}>
                {item.icon}
              </span>
            ) : null}
            <span id={labelId} data-slot="tree-view-label" className={itemSlots.label()}>
              {item.label}
            </span>
          </span>
          {children != null ? (
            <List role="group" data-slot="tree-view-group" className={itemSlots.group()}>
              {children}
            </List>
          ) : null}
        </li>,
      )
    }
    return { nodes: rendered, nextIndex: index }
  }
  const treeItems = renderLevel(0, 0).nodes

  return (
    <List
      ref={mergedTreeRef}
      role="tree"
      data-slot="tree-view"
      className={rootSlots.root({ className })}
      {...props}
      onBlur={(event) => {
        onBlur?.(event)
        const next = event.relatedTarget
        if (next instanceof Node && !event.currentTarget.contains(next)) {
          treeHadFocusRef.current = false
          clearTypeahead()
        }
      }}
    >
      {treeItems}
    </List>
  )
}

export { TreeView, treeViewVariants }
export type { TreeViewItem, TreeViewProps }
