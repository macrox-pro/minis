import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Avatar } from './avatar'
import { Skeleton, skeletonVariants } from './skeleton'
import { Stack } from './stack'
import { Text } from './text'
import { Title } from './title'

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
    const { container } = render(
      <Stack className="max-w-sm rounded-surface bg-background p-4" aria-busy="true" aria-label="Loading profile">
        <Stack direction="row" align="center">
          <Avatar fallback={<Skeleton className="size-avatar-md min-h-0 rounded-full" style={{ minHeight: 0 }} />} />
          <Stack className="min-w-0 flex-1" gap="sm">
            <Title level="3">
              <Skeleton className="h-4 w-32" style={{ minHeight: 0 }} />
            </Title>
            <Text>
              <Skeleton className="inline-block h-3 w-48 align-middle" style={{ minHeight: 0 }} />
            </Text>
          </Stack>
        </Stack>
        <Text className="block">
          <Skeleton className="h-3 w-full" style={{ minHeight: 0 }} />
        </Text>
        <Text className="block">
          <Skeleton className="h-3 w-full" style={{ minHeight: 0 }} />
        </Text>
        <Text className="block">
          <Skeleton className="h-3 w-2/3" style={{ minHeight: 0 }} />
        </Text>
      </Stack>,
    )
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
