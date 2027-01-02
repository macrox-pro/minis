import { Text, tv } from '@macrox-pro/minis'
import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

import { content } from '../content'
import { DocsLink, locationHashId } from '../router'

type TocHeading = {
  id: string
  label: string
  level: 2 | 3
}

const tocVariants = tv({
  slots: {
    root: 'hidden max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-sm)-var(--minis-space-3)_*_2_-_1px-var(--minis-space-6)_*_2)] w-56 shrink-0 self-start overflow-y-auto overscroll-contain xl:sticky xl:top-[calc(var(--minis-safe-top,0px)+var(--minis-size-control-sm)+var(--minis-space-3)_*_2_+_1px_+_var(--minis-space-6))] xl:block',
    title: 'px-space-2 pb-space-2 text-size-caption-2 leading-caption-2 font-weight-2 text-section-header uppercase',
    list: 'm-0 flex list-none flex-col gap-space-1 p-0',
    item: 'min-w-0',
    link: 'flex min-h-control-sm items-center rounded-control px-space-2 text-size-caption-1 leading-caption-1 text-muted-foreground no-underline transition-colors duration-[var(--minis-navigation-color-duration)] hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))] hover:text-foreground hover:no-underline focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
  },
  variants: {
    nested: {
      true: { item: 'pl-space-3', link: 'text-size-caption-2 leading-caption-2' },
      false: {},
    },
    active: {
      true: { link: 'bg-primary/10 font-weight-2 text-foreground' },
      false: {},
    },
  },
  defaultVariants: { nested: false, active: false },
})

const styles = tocVariants()

function sameHeadings(previous: TocHeading[], next: TocHeading[]): boolean {
  return (
    previous.length === next.length &&
    previous.every(
      (heading, index) =>
        heading.id === next[index]?.id && heading.label === next[index]?.label && heading.level === next[index]?.level,
    )
  )
}

/**
 * Right-side "On this page" TOC built from the headings actually rendered inside
 * `main` (`[data-doc-heading][id]`). The active section follows an
 * IntersectionObserver scoped to those headings and cleaned up on route change
 * or unmount; its top root margin matches the heading scroll margin so a
 * jumped-to heading becomes active instead of the section after it. Narrow
 * viewports hide the rail completely.
 */
export function OnThisPage({
  mainRef,
  route,
  locationKey,
}: {
  mainRef: RefObject<HTMLElement | null>
  route: string
  locationKey: string
}) {
  const [headings, setHeadings] = useState<TocHeading[]>([])
  const [activeId, setActiveId] = useState<string | undefined>(undefined)
  const lastRoute = useRef<string | null>(null)
  const hashId = locationHashId(locationKey)

  useEffect(() => {
    const main = mainRef.current
    if (!main) return
    const next = [...main.querySelectorAll<HTMLElement>('[data-doc-heading][id]')].map((element) => ({
      id: element.id,
      label: element.textContent?.trim() || element.id,
      level: element.tagName === 'H3' ? (3 as const) : (2 as const),
    }))
    const routeChanged = lastRoute.current !== route
    lastRoute.current = route
    // A new route always re-seats the heading list so the observer reconnects and cleans up the previous page.
    setHeadings((previous) => (!routeChanged && sameHeadings(previous, next) ? previous : next))
    setActiveId((previous) => {
      if (hashId != null && next.some((heading) => heading.id === hashId)) return hashId
      return previous != null && next.some((heading) => heading.id === previous) ? previous : next[0]?.id
    })
  }, [hashId, mainRef, route])

  useEffect(() => {
    if (!headings.length || typeof IntersectionObserver === 'undefined') return undefined
    const main = mainRef.current
    if (!main) return undefined
    const elements = new Map(
      [...main.querySelectorAll<HTMLElement>('[data-doc-heading][id]')].map((element) => [element.id, element]),
    )
    const firstHeading = elements.values().next().value
    const computedMargin = firstHeading ? Number.parseFloat(getComputedStyle(firstHeading).scrollMarginTop) : Number.NaN
    const topOffset = Number.isFinite(computedMargin) && computedMargin > 0 ? computedMargin : 73
    const visible = new Map<string, boolean>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id
          if (id) visible.set(id, entry.isIntersecting)
        }
        const firstVisible = headings.find((heading) => visible.get(heading.id))
        if (firstVisible) setActiveId(firstVisible.id)
      },
      { rootMargin: `-${topOffset}px 0px -65% 0px`, threshold: 0 },
    )
    for (const heading of headings) {
      const element = elements.get(heading.id)
      if (element) observer.observe(element)
    }
    return () => observer.disconnect()
  }, [headings, mainRef])

  if (!headings.length) return null

  return (
    <aside className={styles.root()} aria-label={content.ui.onThisPage}>
      <Text Component="p" className={styles.title()}>
        {content.ui.onThisPage}
      </Text>
      <ul className={styles.list()}>
        {headings.map((heading) => {
          const active = heading.id === activeId
          const linkStyles = tocVariants({ nested: heading.level === 3, active })
          return (
            <li key={heading.id} className={linkStyles.item()}>
              <DocsLink
                to={`#${heading.id}`}
                aria-current={active ? 'location' : undefined}
                onClick={() => setActiveId(heading.id)}
                className={linkStyles.link()}
              >
                {heading.label}
              </DocsLink>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}
