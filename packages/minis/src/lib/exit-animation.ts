type OwnedAnimation = Animation & {
  animationName?: string
}

function collectOwnedExitAnimations(node: HTMLElement, animationName: string): Animation[] {
  if (typeof node.getAnimations !== 'function') return []
  return node.getAnimations().filter((animation) => {
    const effect = animation.effect as
      (KeyframeEffect & { target?: Element | null; pseudoElement?: string | null }) | null
    if (!effect || effect.target !== node) return false
    if (effect.pseudoElement != null) return false
    if ((animation as OwnedAnimation).animationName !== animationName) return false
    if (animation.playState === 'finished' || animation.playState === 'idle') return false
    if (typeof effect.getComputedTiming !== 'function') return false
    const timing = effect.getComputedTiming()
    if (typeof timing.duration !== 'number' || !Number.isFinite(timing.duration) || timing.duration <= 0) return false
    if (timing.iterations !== undefined && !Number.isFinite(timing.iterations)) return false
    if (timing.endTime !== undefined && !Number.isFinite(timing.endTime)) return false
    return true
  })
}

/**
 * Waits for exactly the owned finite CSS exit animation(s) on one node.
 * Missing nodes, missing Web Animations support, zero duration, reduced motion
 * or unrelated/descendant animations complete synchronously. Paused owned exits
 * are cancelled and settle; an interrupted exit replaced by another owned exit
 * is awaited before completing. Stale callbacks are ignored through `isCurrent`.
 */
function awaitOwnedExit(node: HTMLElement | null, animationName: string, isCurrent: () => boolean, onDone: () => void) {
  const finish = () => {
    if (isCurrent()) onDone()
  }
  if (!node) {
    finish()
    return
  }
  const awaited = new Set<Animation>()
  const step = () => {
    if (!isCurrent()) return
    const owned = collectOwnedExitAnimations(node, animationName).filter((animation) => !awaited.has(animation))
    if (owned.length === 0) {
      finish()
      return
    }
    const settled: Array<Promise<Animation>> = []
    for (const animation of owned) {
      awaited.add(animation)
      if (animation.playState === 'paused' && typeof animation.cancel === 'function') {
        try {
          animation.cancel()
        } catch {
          // A failed cancel still settles through the finished promise.
        }
      }
      settled.push(Promise.resolve(animation.finished))
    }
    void Promise.allSettled(settled).then(step)
  }
  step()
}

export { awaitOwnedExit }
