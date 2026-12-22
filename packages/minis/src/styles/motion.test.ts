import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const motionCss = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), 'motion.css'), 'utf8')

describe('motion.css', () => {
  it('gates overlay and accordion motion behind prefers-reduced-motion', () => {
    expect(motionCss).toContain('.minis-motion-backdrop')
    expect(motionCss).toContain('.minis-motion-dialog')
    expect(motionCss).toContain('.minis-motion-accordion')
    expect(motionCss).toContain('.minis-motion-skeleton')
    expect(motionCss).toContain("[data-slot='checkbox']:checked")
    expect(motionCss).toContain('min-height: 0')
    expect(motionCss).toContain('@media (prefers-reduced-motion: reduce)')
  })
})
