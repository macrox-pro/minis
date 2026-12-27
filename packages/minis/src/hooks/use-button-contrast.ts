import { useLayoutEffect } from 'react'
import type { RefObject } from 'react'

import { pickContrast } from '../lib/contrast'

function contrastColor(from: string | undefined, to: string | undefined) {
  const token = pickContrast(from, to)
  return token ? `var(--minis-contrast-${token})` : undefined
}

/**
 * Resolve any CSS color value through the browser inside the button's token
 * scope, so `var()` chains and math functions produce a concrete color string.
 * Unresolvable values (SSR, jsdom var() chains) return undefined.
 */
function probeColor(element: HTMLElement, value: string): string | undefined {
  const doc = element.ownerDocument
  if (!doc) return undefined
  const view = doc.defaultView
  if (!view || typeof view.getComputedStyle !== 'function') return undefined
  // The baseline is what the environment computes with no declaration at all.
  // When the value cannot resolve (jsdom var() chains, genuinely undefined
  // custom properties), the computed color equals that meaningless default, so
  // bail out instead of reading it.
  const baselineProbe = doc.createElement('span')
  const valueProbe = doc.createElement('span')
  element.appendChild(baselineProbe)
  element.appendChild(valueProbe)
  const baseline = view.getComputedStyle(baselineProbe).color.trim()
  valueProbe.style.color = value
  const resolved = view.getComputedStyle(valueProbe).color.trim()
  baselineProbe.remove()
  valueProbe.remove()
  return resolved === '' || resolved === baseline ? undefined : resolved
}

export function useButtonContrast(
  root: RefObject<HTMLElement | null>,
  enabled: boolean,
  foreground: string | undefined,
  from: string | undefined,
  to: string | undefined,
) {
  const contrast = enabled && !foreground ? contrastColor(from, to) : undefined

  useLayoutEffect(() => {
    const node = root.current
    if (!node || foreground || contrast) return
    if (!enabled) {
      node.style.removeProperty('--minis-button-foreground')
      return
    }

    // React owns explicit and statically resolved colors. Only token-dependent
    // stops need a browser probe and an observer for changes outside React.
    const reprobe = () => {
      const color = contrastColor(
        probeColor(node, from ?? 'var(--minis-primary)'),
        probeColor(node, to ?? 'var(--minis-accent)'),
      )
      if (color) node.style.setProperty('--minis-button-foreground', color)
      else node.style.removeProperty('--minis-button-foreground')
    }
    reprobe()
    const doc = node.ownerDocument
    if (!doc.defaultView || typeof MutationObserver === 'undefined') return
    const observer = new MutationObserver(reprobe)
    const scope = node.closest('[data-minis-root], [data-minis-portal-root], [data-minis-theme], .dark')
    const targets = new Set([doc.documentElement, doc.body, scope])
    const options = { attributeFilter: ['class', 'style', 'data-minis-theme'], attributes: true }
    for (const target of targets) {
      if (target) observer.observe(target, options)
    }
    return () => observer.disconnect()
  }, [root, enabled, foreground, contrast, from, to])

  return foreground ?? contrast
}
