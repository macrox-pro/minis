import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Skeleton, skeletonVariants } from './skeleton'
import { Default } from './skeleton.stories'

describe('Skeleton', () => {
  it('renders div with data-slot skeleton, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Skeleton ref={ref} id="x" className="text-muted-foreground">
        Skeleton
      </Skeleton>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'skeleton')
    expect(el).toHaveTextContent('Skeleton')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(skeletonVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
    expect(el).toHaveAttribute('aria-hidden', 'true')
  })

  it('renders the Storybook Default loading state with avatar, title, and text lines', () => {
    const renderStory = Default.render
    expect(renderStory).toBeTypeOf('function')
    const { container } = render(<>{renderStory?.({}, {} as never)}</>)
    expect(container.querySelector('[data-slot="avatar"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="title"]')).not.toBeNull()
    expect(container.querySelectorAll('[data-slot="text"]').length).toBeGreaterThan(2)
    expect(container.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(3)
    expect(container.querySelector('.rounded-full')).not.toBeNull()
    const line = [...container.querySelectorAll('[data-slot="skeleton"]')].find((node) =>
      (node as HTMLElement).className.includes('h-4'),
    ) as HTMLElement
    expect(line.style.minHeight).toBe('0px')
    const pulses = [...container.querySelectorAll('[data-slot="skeleton"]')]
    expect(pulses.length).toBeGreaterThan(3)
    for (const pulse of pulses) {
      expect(pulse.className).toContain('minis-motion-skeleton')
      expect(pulse.className).not.toContain('animate-pulse')
    }
    const motionCss = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/motion.css'), 'utf8')
    expect(motionCss).toContain('.minis-motion-skeleton')
    expect(motionCss).toContain('@media (prefers-reduced-motion: reduce)')
    expect(motionCss).toMatch(/prefers-reduced-motion: reduce[\s\S]*\.minis-motion-skeleton/)
  })
})
