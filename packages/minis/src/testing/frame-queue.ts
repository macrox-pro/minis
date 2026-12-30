import { vi } from 'vitest'

/**
 * Deterministic rAF queue: frames advance only when flushed with an explicit
 * timestamp and `cancelAnimationFrame` drops pending callbacks.
 */
export function installFrameQueue() {
  const frames = new Map<number, FrameRequestCallback>()
  let nextId = 1
  let scheduled = 0
  const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    const id = nextId
    nextId += 1
    scheduled += 1
    frames.set(id, callback)
    return id
  })
  const cancel = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((handle) => {
    frames.delete(handle)
  })
  return {
    cancel,
    get frameCount() {
      return frames.size
    },
    get scheduled() {
      return scheduled
    },
    flush(count = frames.size, startAt = 16, stepMs = 0) {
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
      raf.mockRestore()
      cancel.mockRestore()
    },
  }
}
