import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { fireEvent, render, within } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import * as minis from '@macrox-pro/minis'
import { NavBar as RootNavBar, navBarVariants as rootNavBarVariants } from '@macrox-pro/minis'

import { fixedBarVariants } from './fixed-bar'
import { NavBar, navBarVariants } from './nav-bar'
import { Split } from './split'
import { Subheadline } from './subheadline'

function classTokens(className: string): Set<string> {
  return new Set(className.split(/\s+/).filter(Boolean))
}

function expectSlotTokens(className: string, expected: string[]) {
  expect([...classTokens(className)].toSorted()).toEqual([...expected].toSorted())
}

const here = dirname(fileURLToPath(import.meta.url))

describe('NavBar', () => {
  it('composes FixedBar at the top with base classes, ref, native props, and fixed/filled variation', () => {
    const ref = createRef<HTMLDivElement>()
    const onClick = vi.fn()
    const view = render(
      <NavBar
        ref={ref}
        id="page-bar"
        role="banner"
        aria-label="Page bar"
        data-testid="page-bar"
        className="text-muted-foreground"
        onClick={onClick}
        title="Title"
      />,
    )
    const root = view.getByTestId('page-bar')
    const expected = fixedBarVariants({
      side: 'top',
      position: 'sticky',
      filled: true,
      className: navBarVariants().base({ className: 'text-muted-foreground' }),
    })

    expect(root.tagName).toBe('DIV')
    expect(root).toHaveAttribute('data-slot', 'nav-bar')
    expect(root).not.toHaveAttribute('data-slot', 'fixed-bar')
    expect(root.className).toBe(expected)
    expect(root).toHaveAttribute('role', 'banner')
    expect(root).toHaveAttribute('aria-label', 'Page bar')
    expect(root).toHaveAttribute('id', 'page-bar')
    expect(ref.current).toBe(root)
    fireEvent.click(root)
    expect(onClick).toHaveBeenCalledTimes(1)

    const tokens = classTokens(root.className)
    expect(tokens.has('sticky')).toBe(true)
    expect(tokens.has('top-0')).toBe(true)
    expect(tokens.has('pt-safe-top')).toBe(true)
    expect(tokens.has('pl-safe-left')).toBe(true)
    expect(tokens.has('pr-safe-right')).toBe(true)
    expect(tokens.has('bg-header')).toBe(true)
    expect(tokens.has('shadow-bar')).toBe(true)
    expect([...tokens].some((token) => token.startsWith('rounded-'))).toBe(false)

    const fixedView = render(<NavBar position="fixed" filled={false} title="Fixed" />)
    const fixedRoot = fixedView.container.querySelector('[data-slot="nav-bar"]') as HTMLElement
    const fixedTokens = classTokens(fixedRoot.className)
    expect(fixedTokens.has('fixed')).toBe(true)
    expect(fixedTokens.has('pt-safe-top')).toBe(true)
    expect(fixedTokens.has('bg-transparent')).toBe(true)
    expect(fixedTokens.has('bg-header')).toBe(false)
    expect(fixedTokens.has('shadow-bar')).toBe(false)
    expect(fixedRoot).not.toHaveAttribute('role')
  })

  it('keeps every navBarVariants slot key non-empty and exposes no back slot', () => {
    const slots = navBarVariants()
    expectSlotTokens(slots.base(), ['pl-safe-left', 'pr-safe-right'])
    expectSlotTokens(slots.row(), [
      'flex',
      'min-h-control-lg',
      'items-center',
      'gap-space-2',
      'px-space-3',
      'py-space-2',
      'md:gap-space-3',
      'md:px-space-4',
    ])
    expectSlotTokens(slots.leading(), ['flex', 'shrink-0', 'items-center', 'gap-space-2'])
    expectSlotTokens(slots.title(), ['min-w-0', 'flex-1', 'truncate'])
    expectSlotTokens(slots.actions(), ['flex', 'shrink-0', 'items-center', 'gap-space-2'])

    for (const key of ['base', 'row', 'leading', 'title', 'actions'] as const) {
      expect(typeof slots[key]).toBe('function')
      expect(slots[key]().length).toBeGreaterThan(0)
    }
    expect('back' in slots).toBe(false)
  })

  it('renders leading, title, and actions in order only when provided', () => {
    const view = render(
      <NavBar
        leading={<span data-testid="lead">Lead</span>}
        title={<Subheadline weight="2">Heading</Subheadline>}
        actions={<button type="button">Action</button>}
      />,
    )
    const row = view.container.querySelector('[data-slot="nav-bar-row"]') as HTMLElement
    expect(Array.from(row.children).map((child) => child.getAttribute('data-slot'))).toEqual([
      'nav-bar-leading',
      'nav-bar-title',
      'nav-bar-actions',
    ])
    const leading = row.querySelector('[data-slot="nav-bar-leading"]') as HTMLElement
    const title = row.querySelector('[data-slot="nav-bar-title"]') as HTMLElement
    const actions = row.querySelector('[data-slot="nav-bar-actions"]') as HTMLElement
    expectSlotTokens(leading.className, ['flex', 'shrink-0', 'items-center', 'gap-space-2'])
    expectSlotTokens(title.className, ['min-w-0', 'flex-1', 'truncate'])
    expectSlotTokens(actions.className, ['flex', 'shrink-0', 'items-center', 'gap-space-2'])
    expect(within(leading).getByTestId('lead')).toBeInTheDocument()
    expect(within(title).getByRole('heading', { name: 'Heading' })).toBeInTheDocument()
    expect(within(actions).getByRole('button', { name: 'Action' })).toBeInTheDocument()
    expect(view.container.querySelector('[data-slot="nav-bar-back"]')).toBeNull()

    const onlyTitle = render(<NavBar title="Only title" />)
    expect(onlyTitle.container.querySelector('[data-slot="nav-bar-leading"]')).toBeNull()
    expect(onlyTitle.container.querySelector('[data-slot="nav-bar-actions"]')).toBeNull()
    expect(onlyTitle.container.querySelector('[data-slot="nav-bar-title"]')).toHaveTextContent('Only title')

    const empty = render(<NavBar />)
    expect(empty.container.querySelector('[data-slot="nav-bar-row"]')).not.toBeNull()
    expect(empty.container.querySelector('[data-slot="nav-bar-leading"]')).toBeNull()
    expect(empty.container.querySelector('[data-slot="nav-bar-title"]')).toBeNull()
    expect(empty.container.querySelector('[data-slot="nav-bar-actions"]')).toBeNull()

    const leadingOnly = render(
      <NavBar
        leading={
          <button type="button" aria-label="Back">
            App back
          </button>
        }
      />,
    )
    expect(within(leadingOnly.container).getByRole('button', { name: 'Back' })).toBeInTheDocument()
    expect(leadingOnly.container.querySelector('[data-slot="nav-bar-title"]')).toBeNull()

    const falsyTitle = render(<NavBar title={0} />)
    expect(falsyTitle.container.querySelector('[data-slot="nav-bar-title"]')).toHaveTextContent('0')
  })

  it('keeps display classes off the safe-area root and on the inner row', () => {
    const view = render(<NavBar title="Safe" />)
    const root = view.container.querySelector('[data-slot="nav-bar"]') as HTMLElement
    const row = view.container.querySelector('[data-slot="nav-bar-row"]') as HTMLElement
    const rootTokens = classTokens(root.className)
    expect(rootTokens.has('pt-safe-top')).toBe(true)
    expect(rootTokens.has('pl-safe-left')).toBe(true)
    expect(rootTokens.has('pr-safe-right')).toBe(true)
    expect([...rootTokens].some((token) => /^(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr)-space-/.test(token))).toBe(
      false,
    )
    expect(rootTokens.has('gap-space-2')).toBe(false)
    const rowTokens = classTokens(row.className)
    expect(rowTokens.has('py-space-2')).toBe(true)
    expect(rowTokens.has('px-space-3')).toBe(true)
    expect(rowTokens.has('md:px-space-4')).toBe(true)
  })

  it('uses md CSS classes only and never calls matchMedia', () => {
    const matchMedia = vi.fn()
    vi.stubGlobal('matchMedia', matchMedia)
    try {
      const bare = render(<NavBar title="Width" actions={<button type="button">Act</button>} />)
      const row = bare.container.querySelector('[data-slot="nav-bar-row"]') as HTMLElement
      const tokens = classTokens(row.className)
      expect(tokens.has('md:gap-space-3')).toBe(true)
      expect(tokens.has('md:px-space-4')).toBe(true)
      expect(
        [...tokens].some(
          (token) =>
            token.startsWith('@') || token.startsWith('sm:') || token.startsWith('lg:') || token.includes('@container'),
        ),
      ).toBe(false)
      expect(matchMedia).not.toHaveBeenCalled()
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('composes inside Split content and above Split without width utilities or Split coupling', () => {
    const inside = render(
      <Split
        menu={<span data-testid="split-menu">Menu</span>}
        content={
          <div data-testid="split-scroll" className="flex min-h-0 min-w-0 flex-col overflow-y-auto">
            <NavBar
              leading={<span>Lead</span>}
              title={<span>Very long title for the fluid content column</span>}
              actions={<button type="button">Action</button>}
            />
          </div>
        }
      />,
    )
    const split = inside.container.querySelector('[data-slot="split"]') as HTMLElement
    const content = inside.container.querySelector('[data-slot="split-content"]') as HTMLElement
    const nav = inside.container.querySelector('[data-slot="nav-bar"]') as HTMLElement
    expect(content.contains(nav)).toBe(true)
    expect(nav.parentElement).toBe(inside.getByTestId('split-scroll'))
    expect(split.contains(inside.getByTestId('split-menu'))).toBe(true)

    const above = render(
      <div data-testid="page-frame" className="flex min-h-dvh flex-col">
        <NavBar title={<span>Above title</span>} actions={<button type="button">Action</button>} />
        <Split
          menu={<span data-testid="split-menu">Menu</span>}
          content={<span data-testid="split-content">Content</span>}
        />
      </div>,
    )
    const aboveNav = above.container.querySelector('[data-slot="nav-bar"]') as HTMLElement
    const aboveSplit = above.container.querySelector('[data-slot="split"]') as HTMLElement
    expect(aboveNav.parentElement).toBe(above.getByTestId('page-frame'))
    expect(aboveSplit.parentElement).toBe(above.getByTestId('page-frame'))
    expect(aboveNav.contains(aboveSplit)).toBe(false)
    expect(aboveSplit.contains(aboveNav)).toBe(false)
    for (const element of [nav, aboveNav]) {
      const tokens = classTokens(element.className)
      expect(
        [...tokens].some(
          (token) => /^(?:w|min-w|max-w|basis)-/.test(token) || token === 'fixed' || token === 'absolute',
        ),
      ).toBe(false)
      expect(element.style.width).toBe('')
    }
    const source = readFileSync(resolve(here, './nav-bar.tsx'), 'utf8')
    expect(source).not.toMatch(/\bplacement\b/)
    expect(source).not.toContain('Split')
  })

  it('exports NavBar and navBarVariants, removes NavBarBackPolicy, and documents caller-owned ControlSlot', () => {
    expect(RootNavBar).toBe(NavBar)
    expect(rootNavBarVariants).toBe(navBarVariants)
    expect('NavBarBackPolicy' in minis).toBe(false)

    const llms = readFileSync(resolve(here, '../../../../../docs/llms.txt'), 'utf8')
    for (const name of ['NavBar', 'navBarVariants', 'NavBarProps']) {
      expect(llms).toContain(name)
    }
    const navBarLine = llms.split('\n').find((line) => line.startsWith('- `NavBar`'))
    expect(navBarLine).toContain('ControlSlot')
    expect(navBarLine).not.toMatch(/back policy|backLabel|fallback back|NavBarBackPolicy/i)
  })

  it('has no unibridge import, fallback control state, back policy, or synthesized back control', () => {
    const source = readFileSync(resolve(here, './nav-bar.tsx'), 'utf8')
    for (const forbidden of [
      '@unibridge',
      'ControlSlot',
      'ControlsContext',
      'useControl',
      'useBackButton',
      'useHostBackButton',
      'NavBarBackPolicy',
      'backLabel',
      'nav-bar-back',
      '.acquire(',
    ]) {
      expect(source).not.toContain(forbidden)
    }
  })
})
