/**
 * CSS easing parsing and evaluation shared by the programmatic scroll animation
 * and the selection motion config. Pure JS because native smooth scrolling has
 * no duration or easing control.
 */

type Easing = (progress: number) => number

/** CSS keyword curves; the browser-standard control-point values. */
const keywordCurves: Record<string, readonly [number, number, number, number]> = {
  linear: [0, 0, 1, 1],
  ease: [0.25, 0.1, 0.25, 1],
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
}

/**
 * Precomputed so every keyword (and the fallback) returns the same closure.
 * A Map keeps lookups own-key only, so strings such as `toString`,
 * `__proto__` or `constructor` never resolve to inherited Object members.
 */
const keywordEasings = new Map<string, Easing>(
  Object.entries(keywordCurves).map(([name, curve]) => [name, cubicBezier(...curve)]),
)

const defaultEasing: Easing = keywordEasings.get('ease-in-out') ?? cubicBezier(0.42, 0, 0.58, 1)

/**
 * The one-dimensional cubic Bezier `y(t)` for a fixed x curve, solved by
 * Newton-Raphson with a bisection fallback — the standard CSS timing-function
 * evaluation. Valid for the CSS domain `x1, x2 in [0, 1]`; `y` is unbounded.
 */
function cubicBezier(x1: number, y1: number, x2: number, y2: number): Easing {
  const ax = 3 * x1 - 3 * x2 + 1
  const bx = 3 * x2 - 6 * x1
  const cx = 3 * x1
  const ay = 3 * y1 - 3 * y2 + 1
  const by = 3 * y2 - 6 * y1
  const cy = 3 * y1
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t
  const sampleDX = (t: number) => (3 * ax * t + 2 * bx) * t + cx
  return (progress: number) => {
    if (progress <= 0) return 0
    if (progress >= 1) return 1
    let t = progress
    for (let index = 0; index < 8; index += 1) {
      const error = sampleX(t) - progress
      if (Math.abs(error) < 1e-6) return sampleY(t)
      const derivative = sampleDX(t)
      if (Math.abs(derivative) < 1e-6) break
      t -= error / derivative
    }
    // Bisection fallback when Newton stalls (e.g. at a flat-x control curve).
    let low = 0
    let high = 1
    t = progress
    while (high - low > 1e-6) {
      if (sampleX(t) < progress) low = t
      else high = t
      t = (low + high) / 2
    }
    return sampleY(t)
  }
}

/** Parses a valid CSS `cubic-bezier(x1, y1, x2, y2)` with `x1, x2 in [0, 1]`. */
function parseCubicBezier(easing: unknown): [number, number, number, number] | null {
  if (typeof easing !== 'string') return null
  const match = /^cubic-bezier\((.+)\)$/.exec(easing.trim())
  if (match == null) return null
  const numbers = (match[1] ?? '').split(',').map((part) => Number(part.trim()))
  if (numbers.length !== 4 || !numbers.every((value) => Number.isFinite(value))) return null
  const [x1, y1, x2, y2] = numbers as [number, number, number, number]
  if (x1 < 0 || x1 > 1 || x2 < 0 || x2 > 1) return null
  return [x1, y1, x2, y2]
}

/** True for the CSS easing keywords and valid `cubic-bezier(...)` curves. */
function isValidCssEasing(easing: unknown): easing is string {
  if (typeof easing !== 'string') return false
  const trimmed = easing.trim()
  return keywordEasings.has(trimmed) || parseCubicBezier(trimmed) !== null
}

/**
 * The easing function for a CSS easing string: the `linear`/`ease*` keywords
 * or `cubic-bezier(x1, y1, x2, y2)`. Anything else (including non-strings and
 * out-of-domain control points) falls back to `ease-in-out`.
 */
function resolveEasing(easing: unknown): Easing {
  if (typeof easing !== 'string') return defaultEasing
  const keyword = keywordEasings.get(easing.trim())
  if (keyword != null) return keyword
  const curve = parseCubicBezier(easing)
  if (curve != null) return cubicBezier(...curve)
  return defaultEasing
}

export { isValidCssEasing, resolveEasing }
