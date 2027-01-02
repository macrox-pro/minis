/**
 * Programmatic scroll animation for the date strip: a requestAnimationFrame
 * interpolation of `scrollLeft`. Geometry is measured once by the caller; each
 * frame only writes `scrollLeft`.
 */

import { resolveEasing } from './easing'
import { resolveMotionConfig } from './motion-config'
import { DEFAULT_TIMING } from './timing'

interface ScrollAnimation {
  /** Resolved duration in ms; `null` means instant (no animation). */
  duration: number
  easing: string
}

/** The default smooth animation for the date strip. */
const defaultAnimation: ScrollAnimation = { ...DEFAULT_TIMING.calendarStrip }

/**
 * The resolved strip animation for an `animation` prop value: omitted or
 * `true` is the default smooth scroll, `false` is instant, and an object
 * configures duration in ms (finite >= 0; `0` is instant, negative or
 * non-finite falls back to the default) and easing (invalid strings fall back
 * to `ease-in-out`). Shares the validation with the selection motion config.
 */
function resolveStripAnimation(animation?: boolean | { duration?: number; easing?: string }): ScrollAnimation | null {
  return resolveMotionConfig(animation, defaultAnimation)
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
