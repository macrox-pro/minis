import { useCallback, useLayoutEffect, useRef } from 'react'
import type { PointerEvent, RefObject } from 'react'

type Glow = {
  frame: number | null
  view: Window | null
  shown: boolean
  clientX: number
  clientY: number
  reducedMotion: boolean
}

export function useButtonGlow(root: RefObject<HTMLElement | null>, enabled: boolean) {
  const state = useRef<Glow>({
    frame: null,
    view: null,
    shown: false,
    clientX: 0,
    clientY: 0,
    reducedMotion: false,
  })

  // Keep the last position during the opacity fade. Disabling tracking or
  // unmounting also clears the position so it cannot reappear on re-enable.
  const hide = useCallback(
    (mode: 'fade' | 'reset') => {
      const glow = state.current
      if (mode === 'fade' && glow.frame === null && !glow.shown) return
      if (glow.frame !== null) glow.view?.cancelAnimationFrame(glow.frame)
      glow.frame = null
      glow.shown = false
      const style = root.current?.style
      style?.removeProperty('--minis-button-glow-opacity')
      if (mode === 'reset') {
        style?.removeProperty('--minis-button-cursor-x')
        style?.removeProperty('--minis-button-cursor-y')
      }
    },
    [root],
  )

  useLayoutEffect(() => {
    if (!enabled) {
      hide('reset')
      return
    }
    const view = root.current?.ownerDocument.defaultView
    if (!view || typeof view.matchMedia !== 'function') return
    const query = view.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      state.current.reducedMotion = query.matches
    }
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [root, enabled, hide])

  useLayoutEffect(() => () => hide('reset'), [hide])

  const flush = useCallback(() => {
    const glow = state.current
    glow.frame = null
    const node = root.current
    if (!node) return
    if (!glow.reducedMotion) {
      const rect = node.getBoundingClientRect()
      node.style.setProperty('--minis-button-cursor-x', `${glow.clientX - rect.left}px`)
      node.style.setProperty('--minis-button-cursor-y', `${glow.clientY - rect.top}px`)
    }
    // Reveal with the first position to avoid a flash at the fallback center.
    node.style.setProperty('--minis-button-glow-opacity', '1')
    glow.shown = true
  }, [root])

  function track(event: PointerEvent<HTMLButtonElement>) {
    if (!enabled || (event.pointerType !== 'mouse' && event.pointerType !== 'pen')) return
    const glow = state.current
    if (glow.reducedMotion) {
      if (glow.shown) return
    } else {
      glow.clientX = event.clientX
      glow.clientY = event.clientY
    }
    // Only the latest coordinates reach the DOM, at most once per frame.
    if (glow.frame !== null) return
    const view = event.currentTarget.ownerDocument.defaultView
    if (view && typeof view.requestAnimationFrame === 'function') {
      glow.view = view
      glow.frame = view.requestAnimationFrame(flush)
    } else {
      flush()
    }
  }

  return { track, fade: () => hide('fade') }
}
