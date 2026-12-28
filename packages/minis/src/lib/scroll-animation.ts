/**
 * Programmatic scroll animation for the date strip: a requestAnimationFrame
 * interpolation of `scrollLeft` with CSS-easing curves evaluated in pure JS
 * (native smooth scrolling has no duration or easing control). Geometry is
 * measured once by the caller; each frame only writes `scrollLeft`.
 */

type ScrollEasing = (progress: number) => number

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
const keywordEasings = new Map<string, ScrollEasing>(
  Object.entries(keywordCurves).map(([name, curve]) => [name, cubicBezier(...curve)]),
)

const defaultEasing: ScrollEasing = keywordEasings.get('ease-in-out') ?? cubicBezier(0.42, 0, 0.58, 1)

/**
 * The one-dimensional cubic Bezier `y(t)` for a fixed x curve, solved by
 * Newton-Raphson with a bisection fallback — the standard CSS timing-function
 * evaluation. Valid for the CSS domain `x1, x2 in [0, 1]`; `y` is unbounded.
 */
function cubicBezier(x1: number, y1: number, x2: number, y2: number): ScrollEasing {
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

/**
 * The easing function for a CSS easing string: the `linear`/`ease*` keywords
 * or `cubic-bezier(x1, y1, x2, y2)`. Anything else (including non-strings and
 * out-of-domain control points) falls back to `ease-in-out`.
 */
function resolveEasing(easing: unknown): ScrollEasing {
  if (typeof easing !== 'string') return defaultEasing
  const keyword = keywordEasings.get(easing)
  if (keyword != null) return keyword
  const match = /^cubic-bezier\((.+)\)$/.exec(easing.trim())
  if (match != null) {
    const numbers = (match[1] ?? '').split(',').map((part) => Number(part.trim()))
    if (numbers.length === 4 && numbers.every((n) => Number.isFinite(n))) {
      const [x1, y1, x2, y2] = numbers as [number, number, number, number]
      if (x1 >= 0 && x1 <= 1 && x2 >= 0 && x2 <= 1) return cubicBezier(x1, y1, x2, y2)
    }
  }
  return defaultEasing
}

interface ScrollAnimation {
  /** Resolved duration in ms; `null` means instant (no animation). */
  duration: number
  easing: string
}

/** The default smooth animation for the date strip. */
const defaultAnimation: ScrollAnimation = { duration: 360, easing: 'ease-in-out' }

/**
 * The resolved strip animation for an `animation` prop value: omitted or
 * `true` is the default smooth scroll, `false` is instant, and an object
 * configures duration in ms (finite >= 0; `0` is instant, negative or
 * non-finite falls back to the default) and easing (invalid strings fall back
 * to `ease-in-out` when the animation starts).
 */
function resolveStripAnimation(animation?: boolean | { duration?: number; easing?: string }): ScrollAnimation | null {
  if (animation === false) return null
  if (animation == null || animation === true) return defaultAnimation
  const requested = animation.duration
  const duration =
    typeof requested === 'number' && Number.isFinite(requested) && requested >= 0
      ? requested
      : defaultAnimation.duration
  if (duration === 0) return null
  const easing =
    typeof animation.easing === 'string' && animation.easing.trim() !== '' ? animation.easing : defaultAnimation.easing
  return { duration, easing }
}

interface AnimateScrollLeftOptions {
  element: HTMLElement
  /** Target `scrollLeft`; the browser clamps it to the scrollable range. */
  to: number
  duration: number
  easing: string
  /** `prefers-reduced-motion: reduce` forces the instant path. */
  prefersReducedMotion?: boolean
  /** Called once when the target is written (final frame or the instant path); not on cancel. */
  onFinish?: () => void
}

interface ScrollAnimationHandle {
  cancel(): void
  retarget(to: number): void
}

/**
 * Animate `element.scrollLeft` to the target over `duration` ms with the CSS
 * easing curve. A changed target preserves the latest displayed position and
 * velocity with a cubic Hermite segment. Geometry is read by the caller; each
 * frame only writes `scrollLeft`. Reduced motion, a non-positive duration or a
 * zero distance jump instantly.
 */
function animateScrollLeft({
  element,
  to,
  duration,
  easing,
  prefersReducedMotion = false,
  onFinish,
}: AnimateScrollLeftOptions): ScrollAnimationHandle {
  let from = element.scrollLeft
  let target = to
  let currentPosition = from
  let velocity = 0
  let initialVelocity = 0
  let previousTime: number | null = null
  let segmentStartedAt: number | null = null
  let retargeted = false
  let rafId = 0
  const distance = Math.abs(target - from)
  if (prefersReducedMotion || duration <= 0 || distance < 1) {
    element.scrollLeft = target
    onFinish?.()
    return { cancel: () => undefined, retarget: () => undefined }
  }
  const ease = resolveEasing(easing)
  const step = (now: number) => {
    if (segmentStartedAt == null) segmentStartedAt = now
    const progress = Math.min(1, Math.max(0, (now - segmentStartedAt) / duration))
    let position: number
    if (retargeted) {
      const squared = progress * progress
      const cubed = squared * progress
      const fromWeight = 2 * cubed - 3 * squared + 1
      const velocityWeight = cubed - 2 * squared + progress
      const targetWeight = -2 * cubed + 3 * squared
      position = fromWeight * from + velocityWeight * duration * initialVelocity + targetWeight * target
    } else {
      position = from + (target - from) * ease(progress)
    }
    const elapsed = previousTime == null ? 0 : now - previousTime
    if (elapsed > 0) velocity = (position - currentPosition) / elapsed
    currentPosition = position
    previousTime = now
    element.scrollLeft = position
    if (progress < 1) {
      rafId = requestAnimationFrame(step)
    } else {
      rafId = 0
      element.scrollLeft = target
      currentPosition = target
      velocity = 0
      onFinish?.()
    }
  }
  rafId = requestAnimationFrame(step)
  return {
    cancel() {
      if (rafId === 0) return
      cancelAnimationFrame(rafId)
      rafId = 0
    },
    retarget(nextTarget) {
      if (rafId === 0 || nextTarget === target) return
      from = currentPosition
      initialVelocity = velocity
      target = nextTarget
      segmentStartedAt = previousTime
      retargeted = true
    },
  }
}

export { animateScrollLeft, resolveEasing, resolveStripAnimation }
