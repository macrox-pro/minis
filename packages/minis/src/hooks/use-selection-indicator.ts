import type { CSSProperties, RefObject } from 'react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { resolveMotionConfig } from '../lib/motion-config'
import type { AnimationOption } from '../lib/motion-config'
import { measureIndicatorGeometry, resolveSelectionDirection } from '../lib/selection-geometry'
import type { IndicatorGeometry } from '../lib/selection-geometry'

type UseSelectionIndicatorOptions = {
  /** The positioned scroll/content container that hosts the indicator. */
  containerRef: RefObject<HTMLElement | null>
  /** Rendered item values in DOM order. */
  values: readonly string[]
  /** The currently selected value, or undefined when nothing is selected. */
  selected: string | undefined
  /** Shared selection motion prop contract. */
  animation?: AnimationOption
  /** Selector inside the registered item used as the measured target. */
  targetSelector?: string
}

type SelectionIndicator = {
  /** Records each item element for measurement and ResizeObserver observation. */
  registerItem: (value: string, node: HTMLElement | null) => void
  /** Inline geometry and timing variables for the indicator element. */
  style: CSSProperties
  /** True after the first paint frame so later updates can transition. */
  ready: boolean
  /** Latest measured geometry, or null while unmeasured/empty. */
  geometry: IndicatorGeometry | null
}

function sameGeometry(previous: IndicatorGeometry | null, next: IndicatorGeometry | null): boolean {
  if (previous === next) return true
  if (previous == null || next == null) return false
  return (
    Math.abs(previous.x - next.x) < 0.01 &&
    Math.abs(previous.y - next.y) < 0.01 &&
    Math.abs(previous.width - next.width) < 0.01 &&
    Math.abs(previous.height - next.height) < 0.01
  )
}

/**
 * Shared sliding-indicator measurement for Tabs, Tabbar, and SegmentedControl.
 * The layout effect measures the selected item in scroll-content coordinates
 * before paint, observes the container and every rendered item through
 * ResizeObserver plus window resize, and disconnects everything on unmount.
 * The first paint frame keeps `data-ready="false"` and a zero duration so no
 * first-mount transition runs; SSR renders an unmeasured hidden indicator
 * without touching `window`. Reduced motion is handled by the CSS kill rule.
 */
function useSelectionIndicator({
  containerRef,
  values,
  selected,
  animation,
  targetSelector,
}: UseSelectionIndicatorOptions): SelectionIndicator {
  const nodes = useRef(new Map<string, HTMLElement>())
  const [geometry, setGeometry] = useState<IndicatorGeometry | null>(null)
  const [ready, setReady] = useState(false)
  const valuesKey = values.map((value) => `${value.length}:${value}`).join('|')
  const config = resolveMotionConfig(animation)

  const registerItem = useCallback((value: string, node: HTMLElement | null) => {
    if (node == null) nodes.current.delete(value)
    else nodes.current.set(value, node)
  }, [])

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  useLayoutEffect(() => {
    const container = containerRef.current
    if (container == null) {
      setGeometry(null)
      return undefined
    }
    const measure = () => {
      const current = containerRef.current
      if (current == null || selected == null) {
        setGeometry((previous) => (previous == null ? previous : null))
        return
      }
      const item = nodes.current.get(selected)
      if (item == null) {
        setGeometry((previous) => (previous == null ? previous : null))
        return
      }
      const target = targetSelector == null ? item : (item.querySelector<HTMLElement>(targetSelector) ?? item)
      const next = measureIndicatorGeometry({
        container: current.getBoundingClientRect(),
        target: target.getBoundingClientRect(),
        scrollLeft: current.scrollLeft,
        scrollTop: current.scrollTop,
        direction: resolveSelectionDirection(current),
      })
      setGeometry((previous) => (sameGeometry(previous, next) ? previous : next))
    }
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => measure())
    if (observer != null) {
      observer.observe(container)
      if (valuesKey !== '') {
        for (const node of nodes.current.values()) observer.observe(node)
      }
    }
    window.addEventListener('resize', measure)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [containerRef, selected, targetSelector, valuesKey])

  const duration = ready && config != null ? config.duration : 0
  const easing = config?.easing ?? 'linear'
  const style = {
    transform: `translate3d(${geometry?.x ?? 0}px, ${geometry?.y ?? 0}px, 0)`,
    width: `${geometry?.width ?? 0}px`,
    height: `${geometry?.height ?? 0}px`,
    visibility: geometry == null ? 'hidden' : 'visible',
    '--minis-indicator-duration': `${duration}ms`,
    '--minis-indicator-easing': easing,
  } as CSSProperties

  return { registerItem, style, ready, geometry }
}

export { useSelectionIndicator }
export type { SelectionIndicator, UseSelectionIndicatorOptions }
