type SelectionDirection = 'ltr' | 'rtl'

interface RectLike {
  left: number
  top: number
  right: number
  bottom: number
  width: number
  height: number
}

interface IndicatorGeometry {
  /** Horizontal transform for a `start-0` anchored indicator (signed for RTL). */
  x: number
  /** Vertical offset in the container's scroll-content coordinates. */
  y: number
  width: number
  height: number
}

/** Explicit `dir` on the element or an ancestor wins; computed direction is the fallback. */
function resolveSelectionDirection(element: Element | null): SelectionDirection {
  if (element == null) return 'ltr'
  const explicit = element.closest('[dir]')?.getAttribute('dir')?.trim().toLowerCase()
  if (explicit === 'rtl' || explicit === 'ltr') return explicit
  if (typeof getComputedStyle === 'function') {
    const computed = getComputedStyle(element).direction
    if (computed === 'rtl') return 'rtl'
  }
  return 'ltr'
}

/**
 * Geometry for an indicator that is a child of the container (so it scrolls
 * with the container's content) and anchored with the CSS logical
 * `inset-inline-start: 0` (`start-0`):
 *
 * - LTR anchors the left edge, so the transform moves right by the target's
 *   offset from the content's left edge.
 * - RTL anchors the right edge, so the transform moves left by the target's
 *   offset from the content's right edge.
 *
 * Both offsets include `scrollLeft` so the result stays in scroll-content
 * coordinates and does not detach when the container scrolls.
 */
function measureIndicatorGeometry({
  container,
  target,
  scrollLeft,
  scrollTop,
  direction,
}: {
  container: RectLike
  target: RectLike
  scrollLeft: number
  scrollTop: number
  direction: SelectionDirection
}): IndicatorGeometry {
  const y = target.top - container.top + scrollTop
  const x =
    direction === 'rtl' ? -(container.right - target.right - scrollLeft) : target.left - container.left + scrollLeft
  return { x, y, width: target.width, height: target.height }
}

/**
 * The physical `scrollLeft` adjustment that brings the item into the visible
 * container window. Inline-start edges mirror in RTL (right first), while the
 * physical rect delta applied to `scrollLeft` keeps the same sign convention
 * in modern browsers (negative `scrollLeft` in RTL); no left/right assumption
 * is baked into the sign.
 */
function revealScrollDelta(container: RectLike, item: RectLike, direction: SelectionDirection): number {
  if (direction === 'rtl') {
    if (item.right > container.right) return item.right - container.right
    if (item.left < container.left) return item.left - container.left
    return 0
  }
  if (item.left < container.left) return item.left - container.left
  if (item.right > container.right) return item.right - container.right
  return 0
}

export { measureIndicatorGeometry, resolveSelectionDirection, revealScrollDelta }
export type { IndicatorGeometry, RectLike, SelectionDirection }
