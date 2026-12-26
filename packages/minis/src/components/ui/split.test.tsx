import { render } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Split, splitVariants, useSplit } from './split'
import { Tabbar } from './tabbar'

function stubMatchMedia(matchesMd: boolean) {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches: query.includes('48rem') ? matchesMd : false,
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
        onchange: null,
      }) as MediaQueryList,
  )
}

function SplitProbe() {
  const { menuPosition, narrow } = useSplit()
  return (
    <span data-slot="split-probe">
      {menuPosition}:{narrow ? 'narrow' : 'wide'}
    </span>
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Split', () => {
  it('renders div with data-slot split, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Split ref={ref} id="x" className="text-muted-foreground" menu="Menu" content="Content" />,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'split')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(splitVariants().base({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('places menu and content in named slots', () => {
    const { container, getByText } = render(<Split menu="Inbox" content="Message" />)
    expect(container.querySelector('[data-slot="split-menu"]')).toHaveTextContent('Inbox')
    expect(container.querySelector('[data-slot="split-content"]')).toHaveTextContent('Message')
    expect(getByText('Inbox')).toBeInTheDocument()
  })

  it('defaults menuPosition to start and places the menu at the bottom below md', () => {
    const { container } = render(<Split menu="Menu" content="Content" />)
    const root = container.firstElementChild as HTMLElement
    expect(root.className).toContain('flex-col-reverse')
    expect(root.className).toContain('md:flex-row')
    expect(root.className).not.toContain('flex-col ')
    expect(container.querySelector('[data-slot="split-menu"]')?.className).toContain('md:w-56')
    expect(container.querySelector('[data-slot="split-menu"]')?.className).toContain('bg-background')
    expect(container.querySelector('[data-slot="tabbar"]')).toBeNull()
    expect(container.querySelector('[data-slot="fixed-bar"]')).toBeNull()
  })

  it('places the menu at the end from md when menuPosition is end', () => {
    const { container } = render(<Split menu="Menu" content="Content" menuPosition="end" />)
    const root = container.firstElementChild as HTMLElement
    expect(root.className).toContain('md:flex-row-reverse')
    expect(container.querySelector('[data-slot="split-menu"]')?.className).toContain('md:border-l')
  })

  it('places a caller Tabbar and does not mount Tabbar or FixedBar itself', () => {
    const { container } = render(
      <Split menu={<Tabbar items={[{ value: 'inbox', label: 'Inbox' }]} defaultValue="inbox" />} content="Message" />,
    )
    expect(container.querySelector('[data-slot="split-menu"] [data-slot="tabbar"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="fixed-bar"]')).toBeNull()
  })

  it('lets children read menuPosition and the narrow flag through useSplit', () => {
    stubMatchMedia(true)
    const wide = render(<Split menu="Menu" content={<SplitProbe />} menuPosition="end" />)
    expect(wide.getByText('end:wide')).toBeInTheDocument()
    wide.unmount()

    stubMatchMedia(false)
    const narrow = render(<Split menu="Menu" content={<SplitProbe />} />)
    expect(narrow.getByText('start:narrow')).toBeInTheDocument()
  })

  it('reuses one media query for subscription and snapshots, and detaches it on unmount', () => {
    const add = vi.fn()
    const remove = vi.fn()
    const query = vi.fn(() => ({ matches: true, addEventListener: add, removeEventListener: remove }))
    vi.stubGlobal('matchMedia', query)
    const { rerender, unmount } = render(<Split menu="First" />)
    rerender(<Split menu="Second" />)
    unmount()
    expect(query).toHaveBeenCalledTimes(1)
    expect(add).toHaveBeenCalledTimes(1)
    expect(remove).toHaveBeenCalledExactlyOnceWith('change', add.mock.calls[0]?.[1])
  })
})
