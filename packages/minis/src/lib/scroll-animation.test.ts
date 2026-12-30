import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { animateScrollLeft, resolveEasing, resolveStripAnimation } from './scroll-animation'

/** A deterministic rAF queue: frames only advance when flushed with a timestamp. */
function installFrameQueue() {
  const frames = new Map<number, (timestamp: number) => void>()
  let nextId = 1
  const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback: FrameRequestCallback) => {
    const id = nextId
    nextId += 1
    frames.set(id, (timestamp) => callback(timestamp))
    return id
  })
  const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((handle: number) => {
    frames.delete(handle)
  })
  return {
    get frameCount() {
      return frames.size
    },
    flush(count: number, startAt: number, stepMs: number) {
      let timestamp = startAt
      for (let index = 0; index < count; index += 1) {
        const first = frames.entries().next()
        if (first.done) break
        frames.delete(first.value[0])
        first.value[1](timestamp)
        timestamp += stepMs
      }
      return timestamp
    },
    restore() {
      rafSpy.mockRestore()
      cancelSpy.mockRestore()
    },
  }
}

function makeScroller(left = 0): HTMLDivElement {
  const scroller = document.createElement('div')
  Object.defineProperty(scroller, 'scrollLeft', { configurable: true, writable: true, value: left })
  return scroller
}

describe('resolveEasing', () => {
  it('maps every keyword curve to the CSS values and stays monotonic', () => {
    for (const easing of ['linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out']) {
      const ease = resolveEasing(easing)
      expect(ease(0)).toBe(0)
      expect(ease(1)).toBe(1)
    }
    expect(resolveEasing('linear')(0.5)).toBeCloseTo(0.5, 6)
    expect(resolveEasing('ease-out')(0.5)).toBeGreaterThan(0.5)
    expect(resolveEasing('ease-in')(0.5)).toBeLessThan(0.5)
    const ease = resolveEasing('ease-in-out')
    let previous = 0
    for (let step = 1; step <= 100; step += 1) {
      const value = ease(step / 100)
      expect(value).toBeGreaterThanOrEqual(previous)
      previous = value
    }
    expect(previous).toBeCloseTo(1, 6)
  })

  it('evaluates explicit cubic-bezier curves and falls back to ease-out for any other input', () => {
    expect(resolveEasing('cubic-bezier(0, 0, 1, 1)')(0.25)).toBeCloseTo(0.25, 6)
    expect(resolveEasing('cubic-bezier(0.25, 0.1, 0.25, 1)')(0.5)).toBeGreaterThan(0.5)
    const fallback = resolveEasing('ease-in-out')
    const invalidEasings: unknown[] = [
      'toString',
      '__proto__',
      'valueOf',
      'constructor',
      'hasOwnProperty',
      'not-an-easing',
      '',
      'cubic-bezier(1.5, 0, 0, 0)',
      'cubic-bezier(0, 0, -0.5, 1)',
      'cubic-bezier(nan, 0, 1, 1)',
      'cubic-bezier(0.1, 0, 1)',
      undefined,
      42,
    ]
    for (const easing of invalidEasings) {
      const resolved = resolveEasing(easing)
      expect(resolved).toBe(fallback)
      for (const progress of [0, 0.25, 0.5, 0.75, 1]) {
        const value = resolved(progress)
        expect(Number.isFinite(value)).toBe(true)
        expect(value).toBeGreaterThanOrEqual(0)
        expect(value).toBeLessThanOrEqual(1)
      }
    }
  })
})

describe('resolveStripAnimation', () => {
  it('defaults to 360ms ease-in-out, disables for false and configures duration/easing', () => {
    expect(resolveStripAnimation(undefined)).toEqual({ duration: 360, easing: 'ease-in-out' })
    expect(resolveStripAnimation(true)).toEqual({ duration: 360, easing: 'ease-in-out' })
    expect(resolveStripAnimation(false)).toBeNull()
    expect(resolveStripAnimation({ duration: 120, easing: 'linear' })).toEqual({ duration: 120, easing: 'linear' })
    expect(resolveStripAnimation({ easing: 'cubic-bezier(0.2, 0, 0.4, 1)' })).toEqual({
      duration: 360,
      easing: 'cubic-bezier(0.2, 0, 0.4, 1)',
    })
    expect(resolveStripAnimation({ duration: 80 })).toEqual({ duration: 80, easing: 'ease-in-out' })
    expect(resolveStripAnimation({ duration: 100, easing: 'nope' })).toEqual({ duration: 100, easing: 'ease-in-out' })
  })

  it('treats zero as instant and falls back to the default for invalid durations', () => {
    expect(resolveStripAnimation({ duration: 0 })).toBeNull()
    for (const duration of [-10, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(resolveStripAnimation({ duration })).toEqual({ duration: 360, easing: 'ease-in-out' })
    }
  })
})

describe('animateScrollLeft', () => {
  let queue: ReturnType<typeof installFrameQueue>

  beforeEach(() => {
    queue = installFrameQueue()
  })

  afterEach(() => {
    queue.restore()
  })

  it('jumps instantly for reduced motion, zero duration or zero distance', () => {
    const reduced = makeScroller(10)
    const reducedAnimation = animateScrollLeft({
      element: reduced,
      to: 100,
      duration: 300,
      easing: 'ease-out',
      prefersReducedMotion: true,
    })
    expect(reduced.scrollLeft).toBe(100)
    expect(queue.frameCount).toBe(0)
    reducedAnimation.cancel()

    const instant = makeScroller(10)
    animateScrollLeft({ element: instant, to: 100, duration: 0, easing: 'ease-out' })
    expect(instant.scrollLeft).toBe(100)
    expect(queue.frameCount).toBe(0)

    const same = makeScroller(100)
    animateScrollLeft({ element: same, to: 100, duration: 300, easing: 'ease-out' })
    expect(same.scrollLeft).toBe(100)
    expect(queue.frameCount).toBe(0)
  })

  it('interpolates per frame toward the target and finishes exactly at or past the duration', () => {
    const scroller = makeScroller(0)
    animateScrollLeft({ element: scroller, to: 280, duration: 300, easing: 'linear' })
    // Frames at t=0 (start) and t=100 (a third of the duration).
    queue.flush(2, 0, 100)
    expect(scroller.scrollLeft).toBeCloseTo(280 / 3, 4)
    // Frames at t=200 and t=300; the last frame lands exactly on the target.
    queue.flush(2, 200, 100)
    expect(scroller.scrollLeft).toBe(280)
    expect(queue.frameCount).toBe(0)

    const late = makeScroller(0)
    animateScrollLeft({ element: late, to: 280, duration: 100, easing: 'linear' })
    queue.flush(2, 0, 250)
    expect(late.scrollLeft).toBe(280)
    expect(queue.frameCount).toBe(0)
  })

  it('eases writes with the resolved curve and the default fallback for invalid strings', () => {
    const eased = makeScroller(0)
    animateScrollLeft({ element: eased, to: 280, duration: 300, easing: 'ease-out' })
    queue.flush(2, 0, 150)
    expect(eased.scrollLeft).toBeGreaterThan(140)

    const invalid = makeScroller(0)
    const invalidAnimation = animateScrollLeft({ element: invalid, to: 280, duration: 300, easing: 'not-an-easing' })
    queue.flush(2, 0, 150)
    const fallback = makeScroller(0)
    const fallbackAnimation = animateScrollLeft({ element: fallback, to: 280, duration: 300, easing: 'ease-in-out' })
    queue.flush(2, 0, 150)
    invalidAnimation.cancel()
    fallbackAnimation.cancel()
    expect(invalid.scrollLeft).toBeCloseTo(fallback.scrollLeft, 6)
  })

  it('stops writing frames after an idempotent cancel', () => {
    const scroller = makeScroller(0)
    const animation = animateScrollLeft({ element: scroller, to: 280, duration: 300, easing: 'linear' })
    queue.flush(2, 0, 50)
    const afterSecondFrame = scroller.scrollLeft
    expect(afterSecondFrame).toBeGreaterThan(0)
    animation.cancel()
    animation.cancel()
    expect(queue.frameCount).toBe(0)
    queue.flush(2, 100, 50)
    expect(scroller.scrollLeft).toBe(afterSecondFrame)
  })

  it('preserves the current velocity when a running glide reverses target', () => {
    const scroller = makeScroller(0)
    const animation = animateScrollLeft({ element: scroller, to: 600, duration: 360, easing: 'ease-in-out' })
    queue.flush(5, 0, 20)
    const beforeRetarget = scroller.scrollLeft

    animation.retarget(20)

    expect(scroller.scrollLeft).toBe(beforeRetarget)
    queue.flush(1, 100, 20)
    expect(scroller.scrollLeft).toBeGreaterThan(beforeRetarget)
    queue.flush(30, 120, 20)
    expect(scroller.scrollLeft).toBe(20)
    expect(queue.frameCount).toBe(0)
  })

  it('calls onFinish once on completion and instant paths, never on cancel', () => {
    const instant = makeScroller(0)
    const instantFinish = vi.fn()
    animateScrollLeft({
      element: instant,
      to: 280,
      duration: 300,
      easing: 'linear',
      prefersReducedMotion: true,
      onFinish: instantFinish,
    })
    expect(instant.scrollLeft).toBe(280)
    expect(instantFinish).toHaveBeenCalledTimes(1)

    const animated = makeScroller(0)
    const finish = vi.fn()
    animateScrollLeft({ element: animated, to: 280, duration: 100, easing: 'linear', onFinish: finish })
    queue.flush(2, 0, 50)
    expect(finish).not.toHaveBeenCalled()
    queue.flush(2, 100, 50)
    expect(animated.scrollLeft).toBe(280)
    expect(finish).toHaveBeenCalledTimes(1)

    const cancelled = makeScroller(0)
    const never = vi.fn()
    const animation = animateScrollLeft({
      element: cancelled,
      to: 280,
      duration: 100,
      easing: 'linear',
      onFinish: never,
    })
    queue.flush(2, 0, 50)
    animation.cancel()
    queue.flush(2, 100, 50)
    expect(never).not.toHaveBeenCalled()
  })
})
