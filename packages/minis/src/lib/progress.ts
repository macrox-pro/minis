/**
 * Shared progress normalization and value-to-color helpers for Progress and
 * CircularProgress. Pure functions only: no DOM reads, timers or SSR probes.
 */

type ProgressRange = {
  max: number
  value: number
}

type ProgressStop = {
  value: number
  color: string
}

type ProgressValueColor = {
  fallback: string
  color: string
}

/** Normalize a value/max pair once for both ARIA and geometry. */
function normalizeProgress(value: number, max: number, fallbackMax = 100): ProgressRange {
  const safeFallback = Number.isFinite(fallbackMax) && fallbackMax > 0 ? fallbackMax : 100
  const safeMax = Number.isFinite(max) && max > 0 ? max : safeFallback
  const clamped = Number.isNaN(value) ? 0 : Math.min(safeMax, Math.max(0, value))
  return { max: safeMax, value: clamped }
}

/**
 * Return valid color stops sorted by value without mutating the input. Invalid
 * values, blank colors and duplicates are ignored; the last duplicate wins.
 */
function normalizeProgressStops(stops: readonly ProgressStop[]): ProgressStop[] {
  const byValue = new Map<number, string>()
  for (const stop of stops) {
    if (stop == null || !Number.isFinite(stop.value)) continue
    const color = typeof stop.color === 'string' ? stop.color.trim() : ''
    if (color === '') continue
    byValue.set(stop.value, color)
  }
  return Array.from(byValue, ([value, color]) => ({ value, color })).toSorted(
    (first, second) => first.value - second.value,
  )
}

/**
 * Resolve the color for a normalized value. Below/above the stops and on an
 * exact stop the color is solid; between stops it is a CSS `color-mix` in
 * `oklab` between the bracketing stops. `fallback` is the lower stop color used
 * where `color-mix` is unsupported.
 */
function resolveProgressColor(stops: readonly ProgressStop[], value: number): ProgressValueColor | undefined {
  if (stops.length === 0) return undefined
  const first = stops[0]
  const last = stops[stops.length - 1]
  if (first == null || last == null) return undefined
  if (value <= first.value) return { fallback: first.color, color: first.color }
  if (value >= last.value) return { fallback: last.color, color: last.color }

  for (let index = 0; index < stops.length - 1; index += 1) {
    const lower = stops[index]
    const upper = stops[index + 1]
    if (lower == null || upper == null) continue
    if (value === lower.value) return { fallback: lower.color, color: lower.color }
    if (value === upper.value) return { fallback: upper.color, color: upper.color }
    if (value > lower.value && value < upper.value) {
      const ratio = (value - lower.value) / (upper.value - lower.value)
      const lowerWeight = Math.round((1 - ratio) * 10000) / 100
      return {
        fallback: lower.color,
        color: `color-mix(in oklab, ${lower.color} ${lowerWeight}%, ${upper.color})`,
      }
    }
  }
  return { fallback: last.color, color: last.color }
}

export { normalizeProgress, normalizeProgressStops, resolveProgressColor }
export type { ProgressRange, ProgressStop, ProgressValueColor }
