import type { ReactNode } from 'react'

// Preserve zero while excluding values that render no text or elements.
export function hasContent(node: ReactNode): boolean {
  if (Array.isArray(node)) return node.some(hasContent)
  return node != null && typeof node !== 'boolean' && node !== ''
}
