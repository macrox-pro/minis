/**
 * `prefers-reduced-motion: reduce` checked at the moment a programmatic motion
 * starts: the kit's wheels and strips fall back to instant jumps under it.
 */
function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export { prefersReducedMotion }
