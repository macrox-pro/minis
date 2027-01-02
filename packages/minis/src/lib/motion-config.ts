import { isValidCssEasing } from './easing'
import { DEFAULT_TIMING } from './timing'

type AnimationOption = boolean | { duration?: number; easing?: string }

type MotionConfig = {
  /** Resolved duration in ms; always greater than zero. */
  duration: number
  /** Validated CSS easing passed to the transition or animation. */
  easing: string
}

/** Shared selection motion defaults: 220ms with a soft deceleration curve. */
const selectionMotion: MotionConfig = { ...DEFAULT_TIMING.selection }

/**
 * Resolves the shared `animation` prop contract of selection indicators and
 * scroll strips: omitted/`true` uses `defaults`, `false` is instant (`null`),
 * a finite non-negative duration configures it (`0` is instant; negative or
 * non-finite falls back), and invalid easing strings fall back to the default
 * easing. Valid CSS keywords and `cubic-bezier(...)` curves are kept trimmed.
 */
function resolveMotionConfig(
  animation?: AnimationOption,
  defaults: MotionConfig = selectionMotion,
): MotionConfig | null {
  if (animation === false) return null
  if (animation == null || animation === true) return defaults
  const requested = animation.duration
  const duration =
    typeof requested === 'number' && Number.isFinite(requested) && requested >= 0 ? requested : defaults.duration
  if (duration === 0) return null
  const easing = isValidCssEasing(animation.easing) ? animation.easing.trim() : defaults.easing
  return { duration, easing }
}

export { resolveMotionConfig, selectionMotion }
export type { AnimationOption, MotionConfig }
