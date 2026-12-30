import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { stubMatchMedia } from '../../testing/media'
import { Split, useSplit } from './split'
import { Tabbar } from './tabbar'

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
  it('places menu and content in named slots and renders only caller-provided navigation', () => {
    const { container, getByText } = render(
      <Split menu={<Tabbar items={[{ value: 'inbox', label: 'Inbox' }]} defaultValue="inbox" />} content="Message" />,
    )
    expect(container.querySelector('[data-slot="split-menu"] [data-slot="tabbar"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="split-content"]')).toHaveTextContent('Message')
    expect(container.querySelector('[data-slot="fixed-bar"]')).toBeNull()
    expect(getByText('Inbox')).toBeInTheDocument()
  })

  it('exposes menuPosition and the narrow breakpoint flag through useSplit', () => {
    stubMatchMedia({ md: true })
    const wide = render(<Split menu="Menu" content={<SplitProbe />} menuPosition="end" />)
    expect(wide.getByText('end:wide')).toBeInTheDocument()
    wide.unmount()

    stubMatchMedia({ md: false })
    const narrow = render(<Split menu="Menu" content={<SplitProbe />} />)
    expect(narrow.getByText('start:narrow')).toBeInTheDocument()
  })

  it('reuses one media query for subscription and snapshots and detaches it on unmount', () => {
    const media = stubMatchMedia({ md: true })
    const { rerender, unmount } = render(<Split menu="First" />)
    rerender(<Split menu="Second" />)
    expect(media.matchMedia).toHaveBeenCalledTimes(1)
    expect(media.listenerCount('(min-width: 48rem)')).toBe(1)
    unmount()
    expect(media.listenerCount('(min-width: 48rem)')).toBe(0)
  })
})
