import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import minisPackage from '../../../packages/minis/package.json'
import { App } from './app'
import { content } from './content'
import { MINIS_VERSION } from './version'

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function visit(path: string) {
  window.history.replaceState(null, '', path)
}

let restoreMatchMedia: (() => void) | undefined

function installMatchMedia(initial: boolean) {
  const listeners = new Set<() => void>()
  let matches = initial
  const media = {
    get matches() {
      return matches
    },
    media: '(min-width: 48rem)',
    onchange: null,
    addEventListener: (_type: string, listener: () => void) => {
      listeners.add(listener)
    },
    removeEventListener: (_type: string, listener: () => void) => {
      listeners.delete(listener)
    },
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  } as unknown as MediaQueryList
  const previous = window.matchMedia as typeof window.matchMedia | undefined
  window.matchMedia = (() => media) as unknown as typeof window.matchMedia
  restoreMatchMedia = () => {
    if (previous === undefined) Reflect.deleteProperty(window, 'matchMedia')
    else window.matchMedia = previous
  }
  return {
    set(next: boolean) {
      matches = next
      for (const listener of listeners) listener()
    },
  }
}

beforeEach(() => {
  visit('/')
  window.localStorage.clear()
})

class StubIntersectionObserver {
  static instances: StubIntersectionObserver[] = []
  readonly observed: Element[] = []
  disconnected = false
  constructor(
    readonly callback: IntersectionObserverCallback,
    readonly options?: IntersectionObserverInit,
  ) {
    StubIntersectionObserver.instances.push(this)
  }
  observe(node: Element) {
    this.observed.push(node)
  }
  unobserve() {}
  disconnect() {
    this.disconnected = true
  }
  trigger(entries: Array<{ target: Element; isIntersecting: boolean }>) {
    this.callback(entries as unknown as IntersectionObserverEntry[], this as unknown as IntersectionObserver)
  }
}

const originalIntersectionObserver = globalThis.IntersectionObserver
const originalScrollIntoView = Element.prototype.scrollIntoView

function installScrollSpy() {
  const scrollIntoView = vi.fn()
  Element.prototype.scrollIntoView = scrollIntoView
  return scrollIntoView
}

function installIntersectionObserver() {
  StubIntersectionObserver.instances = []
  globalThis.IntersectionObserver = StubIntersectionObserver as unknown as typeof IntersectionObserver
}

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  restoreMatchMedia?.()
  restoreMatchMedia = undefined
  globalThis.IntersectionObserver = originalIntersectionObserver
  if (originalScrollIntoView === undefined) {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  } else {
    Element.prototype.scrollIntoView = originalScrollIntoView
  }
  vi.restoreAllMocks()
})

describe('docs app shell', () => {
  it('renders the exact package version once, in the NavBar only', () => {
    render(<App />)
    expect(MINIS_VERSION).toBe(minisPackage.version)
    const badge = screen.getByTestId('minis-version')
    expect(badge).toHaveTextContent(`v${MINIS_VERSION}`)
    expect(badge.closest('header')).not.toBeNull()
    expect(screen.getAllByText(`v${MINIS_VERSION}`)).toHaveLength(1)
    const nav = screen.getByRole('navigation', { name: 'Documentation' })
    expect(nav).not.toHaveTextContent(`v${MINIS_VERSION}`)
    expect(nav).not.toHaveTextContent(`${content.siteName} v`)
  })

  it('shows section navigation, all nine groups, component links and external links', () => {
    render(<App />)
    const nav = screen.getByRole('navigation', { name: 'Documentation' })
    for (const item of content.primaryNav) {
      expect(screen.getAllByRole('link', { name: item.label }).length).toBeGreaterThanOrEqual(1)
    }
    for (const group of content.groups) {
      expect(nav.textContent).toContain(group.title)
    }
    const firstComponent = content.components[0]!
    expect(screen.queryByRole('link', { name: firstComponent.name })).not.toBeInTheDocument()
    for (const group of content.groups) {
      const summary = within(nav).getByRole('button', { name: new RegExp(`^${escapeRegExp(group.title)}`) })
      expect(summary).toHaveAttribute('aria-expanded', 'false')
      fireEvent.click(summary)
      expect(summary).toHaveAttribute('aria-expanded', 'true')
      expect(summary.querySelector('svg')).toHaveClass('rotate-90')
    }
    for (const component of content.components) {
      expect(screen.getAllByRole('link', { name: component.name }).length).toBeGreaterThanOrEqual(1)
    }
    const storybookLinks = screen.getAllByRole('link', { name: content.links.storybook })
    expect(storybookLinks.some((link) => link.getAttribute('href') === content.storybookUrl)).toBe(true)
    expect(storybookLinks.some((link) => link.querySelector('svg[aria-hidden="true"]'))).toBe(true)
    const playgroundLinks = screen.getAllByRole('link', { name: content.links.playground })
    expect(playgroundLinks.some((link) => link.getAttribute('href') === content.playgroundUrl)).toBe(true)
    expect(playgroundLinks.some((link) => link.querySelector('svg[aria-hidden="true"]'))).toBe(true)
  })

  it('animates catalog group disclosure with accessible state and rotating chevrons', () => {
    render(<App />)
    const nav = screen.getByRole('navigation', { name: 'Documentation' })
    const group = content.groups[0]!
    const summary = within(nav).getByRole('button', { name: new RegExp(`^${escapeRegExp(group.title)}`) })
    const panelId = summary.getAttribute('aria-controls')
    expect(panelId).toBeTruthy()
    const panel = document.getElementById(panelId!)
    expect(panel).toHaveAttribute('data-state', 'closed')
    expect(panel).toHaveAttribute('aria-hidden', 'true')
    expect(panel).toHaveClass('grid-rows-[0fr]', 'transition-[grid-template-rows]', 'motion-reduce:transition-none')
    expect(summary.querySelector('svg')).toHaveClass('transition-transform', 'motion-reduce:transition-none')

    fireEvent.click(summary)
    expect(summary).toHaveAttribute('aria-expanded', 'true')
    expect(panel).toHaveAttribute('data-state', 'open')
    expect(panel).not.toHaveAttribute('aria-hidden')
    expect(panel).toHaveClass('grid-rows-[1fr]')
    expect(summary.querySelector('svg')).toHaveClass('rotate-90')

    fireEvent.click(summary)
    expect(summary).toHaveAttribute('aria-expanded', 'false')
    expect(panel).toHaveAttribute('data-state', 'closed')
    expect(panel).toHaveAttribute('aria-hidden', 'true')
  })

  it('marks the active route with aria-current and updates it on navigation', () => {
    visit('/getting-started/')
    render(<App />)
    const active = screen.getByRole('link', { name: 'Getting started' })
    expect(active).toHaveAttribute('aria-current', 'page')
    fireEvent.click(screen.getAllByRole('link', { name: 'Theming and tokens' })[0]!)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Theming and tokens')
    expect(screen.getAllByRole('link', { name: 'Theming and tokens' })[0]!).toHaveAttribute('aria-current', 'page')
  })

  it('opens a labelled anchored theme menu and applies light/dark/auto with Shiki sync', async () => {
    render(<App />)
    const themeButton = screen.getByRole('button', { name: 'Color scheme: Auto' })
    expect(themeButton).toHaveTextContent('')
    expect(themeButton).toHaveAttribute('id')
    expect(themeButton).toHaveAttribute('aria-haspopup', 'menu')
    expect(themeButton).toHaveAttribute('aria-expanded', 'false')
    const controlledMenuId = themeButton.getAttribute('aria-controls')
    expect(controlledMenuId).toBeTruthy()
    const controlledMenu = document.getElementById(controlledMenuId!)
    expect(controlledMenu).toHaveAttribute('role', 'menu')
    expect(controlledMenu).toHaveAttribute('hidden')
    expect(themeButton.querySelector('svg[aria-hidden="true"]')).toHaveClass('tabler-icon-sun-moon')

    fireEvent.click(themeButton)
    expect(themeButton).toHaveAttribute('aria-expanded', 'true')
    const menu = await screen.findByRole('menu', { name: content.ui.themeLabel })
    expect(menu.id).toBe(controlledMenuId)
    expect(menu).toHaveAttribute('aria-label', content.ui.themeLabel)
    expect(menu).toHaveAccessibleName(content.ui.themeLabel)
    expect(menu).toHaveClass('absolute', 'top-full', 'right-0')
    expect(menu).not.toHaveAttribute('hidden')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(within(menu).getByRole('separator')).toBeInTheDocument()
    expect([...menu.children].map((child) => child.getAttribute('role') ?? child.getAttribute('data-slot'))).toEqual([
      'menuitemradio',
      'separator',
      'menuitemradio',
      'menuitemradio',
    ])
    const autoOption = within(menu).getByRole('menuitemradio', { name: content.ui.themeAuto })
    expect(autoOption).toHaveAttribute('aria-checked', 'true')
    expect(autoOption).toHaveAttribute('tabindex', '0')
    expect(autoOption.querySelector('svg[aria-hidden="true"]')).toHaveClass('tabler-icon-sun-moon')
    expect(autoOption.querySelector('.tabler-icon-check')).not.toBeNull()
    const lightOption = within(menu).getByRole('menuitemradio', { name: content.ui.themeLight })
    expect(lightOption).toHaveAttribute('aria-checked', 'false')
    expect(lightOption.querySelector('svg[aria-hidden="true"]')).toHaveClass('tabler-icon-sun')
    expect(lightOption.querySelector('.tabler-icon-check')).toBeNull()
    await waitFor(() => expect(autoOption).toHaveFocus())

    fireEvent.click(lightOption)
    await waitFor(() => expect(screen.queryByRole('menu', { name: content.ui.themeLabel })).toBeNull())
    expect(themeButton).toHaveAccessibleName('Color scheme: Light')
    expect(themeButton).toHaveAttribute('aria-expanded', 'false')
    expect(themeButton).toHaveAttribute('aria-controls', controlledMenuId)
    expect(document.getElementById(controlledMenuId!)).toHaveAttribute('hidden')
    expect(themeButton.querySelector('svg[aria-hidden="true"]')).toHaveClass('tabler-icon-sun')
    expect(document.documentElement.getAttribute('data-minis-theme')).toBe('light')
    expect(window.localStorage.getItem('minis-docs-color-scheme')).toBe('light')
    await waitFor(() => expect(document.querySelector('pre.shiki')).toHaveClass('github-light'))

    fireEvent.click(themeButton)
    const reopened = await screen.findByRole('menu', { name: content.ui.themeLabel })
    expect(within(reopened).getByRole('menuitemradio', { name: content.ui.themeLight })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    fireEvent.click(within(reopened).getByRole('menuitemradio', { name: content.ui.themeDark }))
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    expect(themeButton).toHaveAccessibleName('Color scheme: Dark')
    expect(themeButton.querySelector('svg[aria-hidden="true"]')).toHaveClass('tabler-icon-moon')
    expect(document.documentElement.getAttribute('data-minis-theme')).toBe('dark')
    expect(window.localStorage.getItem('minis-docs-color-scheme')).toBe('dark')
    await waitFor(() => expect(document.querySelector('pre.shiki')).toHaveClass('github-dark'))

    fireEvent.click(themeButton)
    const third = await screen.findByRole('menu', { name: content.ui.themeLabel })
    fireEvent.click(within(third).getByRole('menuitemradio', { name: content.ui.themeAuto }))
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    expect(themeButton).toHaveAccessibleName('Color scheme: Auto')
    expect(themeButton.querySelector('svg[aria-hidden="true"]')).toHaveClass('tabler-icon-sun-moon')
    expect(window.localStorage.getItem('minis-docs-color-scheme')).toBe('auto')
  })

  it('navigates the theme menu with the keyboard and closes on Escape/outside press with focus return', async () => {
    render(<App />)
    const themeButton = screen.getByRole('button', { name: 'Color scheme: Auto' })
    themeButton.focus()
    fireEvent.click(themeButton)
    const menu = await screen.findByRole('menu', { name: content.ui.themeLabel })
    const autoItem = within(menu).getByRole('menuitemradio', { name: content.ui.themeAuto })
    const lightItem = within(menu).getByRole('menuitemradio', { name: content.ui.themeLight })
    const darkItem = within(menu).getByRole('menuitemradio', { name: content.ui.themeDark })
    await waitFor(() => expect(autoItem).toHaveFocus())

    fireEvent.keyDown(autoItem, { key: 'ArrowDown' })
    expect(lightItem).toHaveFocus()
    expect(lightItem).toHaveAttribute('tabindex', '0')
    expect(autoItem).toHaveAttribute('tabindex', '-1')
    fireEvent.keyDown(lightItem, { key: 'End' })
    expect(darkItem).toHaveFocus()
    fireEvent.keyDown(darkItem, { key: 'Home' })
    expect(autoItem).toHaveFocus()
    fireEvent.keyDown(autoItem, { key: 'ArrowUp' })
    expect(darkItem).toHaveFocus()
    fireEvent.keyDown(darkItem, { key: 'ArrowDown' })
    expect(autoItem).toHaveFocus()
    fireEvent.keyDown(autoItem, { key: 'ArrowDown' })
    expect(lightItem).toHaveFocus()
    fireEvent.keyDown(lightItem, { key: 'Enter' })
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await waitFor(() => expect(themeButton).toHaveFocus())
    expect(document.documentElement.getAttribute('data-minis-theme')).toBe('light')
    expect(window.localStorage.getItem('minis-docs-color-scheme')).toBe('light')

    fireEvent.click(themeButton)
    const second = await screen.findByRole('menu', { name: content.ui.themeLabel })
    const secondLight = within(second).getByRole('menuitemradio', { name: content.ui.themeLight })
    await waitFor(() => expect(secondLight).toHaveFocus())
    fireEvent.keyDown(secondLight, { key: 'ArrowDown' })
    const secondDark = within(second).getByRole('menuitemradio', { name: content.ui.themeDark })
    expect(secondDark).toHaveFocus()
    fireEvent.keyDown(secondDark, { key: ' ' })
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await waitFor(() => expect(themeButton).toHaveFocus())
    expect(document.documentElement.getAttribute('data-minis-theme')).toBe('dark')

    fireEvent.click(themeButton)
    const third = await screen.findByRole('menu', { name: content.ui.themeLabel })
    await waitFor(() => expect(within(third).getByRole('menuitemradio', { name: content.ui.themeDark })).toHaveFocus())
    fireEvent.keyDown(document.activeElement ?? third, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await waitFor(() => expect(themeButton).toHaveFocus())
    expect(document.documentElement.getAttribute('data-minis-theme')).toBe('dark')

    fireEvent.click(themeButton)
    await screen.findByRole('menu', { name: content.ui.themeLabel })
    fireEvent.pointerDown(document.body)
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await waitFor(() => expect(themeButton).toHaveFocus())

    fireEvent.click(themeButton)
    await screen.findByRole('menu', { name: content.ui.themeLabel })
    fireEvent.click(themeButton)
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    expect(themeButton).toHaveAttribute('aria-expanded', 'false')

    fireEvent.click(themeButton)
    const tabMenu = await screen.findByRole('menu', { name: content.ui.themeLabel })
    const tabItem = within(tabMenu).getByRole('menuitemradio', { name: content.ui.themeDark })
    fireEvent.keyDown(tabItem, { key: 'Tab' })
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    expect(themeButton).toHaveAttribute('aria-expanded', 'false')
    expect(document.activeElement?.closest('[role="menu"]')).toBeNull()
  })

  it('opens and applies the theme menu at mobile widths', async () => {
    installMatchMedia(false)
    render(<App />)
    const themeButton = screen.getByRole('button', { name: 'Color scheme: Auto' })
    fireEvent.click(themeButton)
    const menu = await screen.findByRole('menu', { name: content.ui.themeLabel })
    expect(menu).toHaveClass('absolute', 'top-full', 'right-0')
    fireEvent.click(within(menu).getByRole('menuitemradio', { name: content.ui.themeDark }))
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    expect(screen.getByRole('button', { name: 'Color scheme: Dark' })).toHaveFocus()
    expect(document.documentElement.getAttribute('data-minis-theme')).toBe('dark')
    expect(window.localStorage.getItem('minis-docs-color-scheme')).toBe('dark')
  })

  it('tabs between visible header controls at narrow widths and skips hidden link wrappers', async () => {
    installMatchMedia(false)
    render(<App />)
    const themeButton = screen.getByRole('button', { name: 'Color scheme: Auto' })
    const header = themeButton.closest('header')!
    const brandLink = within(header).getByRole('link', { name: /^Minis/ })
    const storybookLink = within(header).getByRole('link', { name: content.links.storybook })
    const playgroundLink = within(header).getByRole('link', { name: content.links.playground })
    storybookLink.parentElement!.style.display = 'none'
    playgroundLink.parentElement!.style.display = 'none'

    fireEvent.click(themeButton)
    const shiftTabMenu = await screen.findByRole('menu', { name: content.ui.themeLabel })
    const autoItem = within(shiftTabMenu).getByRole('menuitemradio', { name: content.ui.themeAuto })
    await waitFor(() => expect(autoItem).toHaveFocus())
    fireEvent.keyDown(autoItem, { key: 'Tab', shiftKey: true })
    await waitFor(() => expect(brandLink).toHaveFocus())
    expect(shiftTabMenu).toHaveAttribute('hidden')
    expect(themeButton).toHaveAttribute('aria-expanded', 'false')

    fireEvent.click(themeButton)
    const tabMenu = await screen.findByRole('menu', { name: content.ui.themeLabel })
    const selectedItem = within(tabMenu).getByRole('menuitemradio', { name: content.ui.themeAuto })
    await waitFor(() => expect(selectedItem).toHaveFocus())
    fireEvent.keyDown(selectedItem, { key: 'Tab' })
    const openNavigation = screen.getByRole('button', { name: content.ui.openMenu })
    await waitFor(() => expect(openNavigation).toHaveFocus())
    expect(tabMenu).toHaveAttribute('hidden')
    expect(themeButton).toHaveAttribute('aria-expanded', 'false')
  })

  it('persists the chosen theme menu scheme across remounts and tolerates unavailable storage', async () => {
    const first = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Color scheme: Auto' }))
    fireEvent.click(await screen.findByRole('menuitemradio', { name: content.ui.themeLight }))
    expect(window.localStorage.getItem('minis-docs-color-scheme')).toBe('light')
    first.unmount()

    render(<App />)
    expect(screen.getByRole('button', { name: 'Color scheme: Light' })).toBeInTheDocument()
    cleanup()

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage disabled')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage disabled')
    })
    render(<App />)
    const themeButton = screen.getByRole('button', { name: 'Color scheme: Auto' })
    expect(() => fireEvent.click(themeButton)).not.toThrow()
    const lightOption = await screen.findByRole('menuitemradio', { name: content.ui.themeLight })
    expect(() => fireEvent.click(lightOption)).not.toThrow()
    expect(screen.getByRole('button', { name: 'Color scheme: Light' })).toBeInTheDocument()
    expect(document.documentElement.getAttribute('data-minis-theme')).toBe('light')
  })

  it('exposes accessible mobile menu state with inert content and a contained Surface scrollport', () => {
    installMatchMedia(false)
    render(<App />)
    const shell = screen.getByTestId('docs-sidebar-shell')
    const menuButton = screen.getByRole('button', { name: content.ui.openMenu })
    const panel = screen.getByTestId('docs-sidebar-panel')
    expect(shell).toHaveAttribute('aria-hidden', 'true')
    expect(shell).toHaveAttribute('inert')
    expect(shell).toHaveClass(
      'fixed',
      'inset-x-0',
      'z-20',
      'grid-rows-[0fr]',
      'opacity-0',
      'transition-[grid-template-rows,opacity]',
      'motion-reduce:transition-none',
      'md:sticky',
      'md:z-auto',
      'md:block',
      'md:opacity-100',
      'md:transition-none',
    )
    expect(shell).not.toHaveClass('md:overflow-y-auto')
    expect(shell).not.toHaveClass('docs-sidebar-reveal')
    expect(panel).toHaveClass('min-h-0', 'overflow-y-auto', 'overscroll-contain')
    expect(panel).toHaveAttribute('data-slot', 'surface')
    expect(panel.parentElement).not.toHaveClass('overflow-y-auto')
    expect(shell.parentElement).not.toHaveClass('transition-[gap]')
    expect(screen.queryByRole('navigation', { name: 'Documentation' })).not.toBeInTheDocument()

    fireEvent.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    expect(menuButton).toHaveAccessibleName(content.ui.closeMenu)
    expect(menuButton.querySelector('svg[aria-hidden="true"]')).toHaveClass('tabler-icon-x')
    expect(shell).not.toHaveAttribute('aria-hidden')
    expect(shell).not.toHaveAttribute('inert')
    expect(shell).toHaveClass('grid-rows-[1fr]', 'opacity-100')
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(shell).toHaveAttribute('aria-hidden', 'true')
    expect(shell).toHaveAttribute('inert')
    expect(shell).toHaveClass('grid-rows-[0fr]', 'opacity-0')
  })

  it('animates the mobile menu open and closed with inert content, focus restore and breakpoint changes', () => {
    const media = installMatchMedia(false)
    render(<App />)
    const shell = screen.getByTestId('docs-sidebar-shell')
    const menuButton = screen.getByRole('button', { name: content.ui.openMenu })
    expect(shell).toHaveAttribute('aria-hidden', 'true')
    expect(shell).toHaveAttribute('inert')
    expect(shell).toHaveClass(
      'fixed',
      'inset-x-0',
      'z-20',
      'grid-rows-[0fr]',
      'opacity-0',
      'transition-[grid-template-rows,opacity]',
      'motion-reduce:transition-none',
      'md:sticky',
      'md:z-auto',
      'md:block',
      'md:opacity-100',
      'md:transition-none',
    )
    expect(shell).not.toHaveClass('docs-sidebar-reveal')
    expect(shell).toHaveClass(
      'max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-sm)-var(--minis-space-3)_*_2_-_1px-var(--minis-space-2)-var(--minis-space-4))]',
    )
    expect(shell.parentElement).not.toHaveClass('transition-[gap]')
    expect(screen.queryByRole('navigation', { name: 'Documentation' })).not.toBeInTheDocument()

    fireEvent.click(menuButton)
    expect(shell).not.toHaveAttribute('aria-hidden')
    expect(shell).not.toHaveAttribute('inert')
    expect(shell).toHaveClass('grid-rows-[1fr]', 'opacity-100')
    const nav = screen.getByRole('navigation', { name: 'Documentation' })
    const themingLink = within(nav).getByRole('link', { name: 'Theming and tokens' })
    themingLink.focus()
    expect(themingLink).toHaveFocus()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(shell).toHaveAttribute('aria-hidden', 'true')
    expect(shell).toHaveAttribute('inert')
    expect(shell).toHaveClass('grid-rows-[0fr]', 'opacity-0')
    expect(menuButton).toHaveFocus()

    fireEvent.click(menuButton)
    const routeLink = within(screen.getByRole('navigation', { name: 'Documentation' })).getByRole('link', {
      name: 'Theming and tokens',
    })
    routeLink.focus()
    fireEvent.click(routeLink)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Theming and tokens')
    expect(shell).toHaveAttribute('aria-hidden', 'true')
    expect(shell).toHaveAttribute('inert')
    expect(menuButton).toHaveFocus()

    fireEvent.click(menuButton)
    fireEvent.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(shell).toHaveAttribute('aria-hidden', 'true')
    expect(menuButton).toHaveFocus()

    act(() => media.set(true))
    expect(shell).not.toHaveAttribute('aria-hidden')
    expect(shell).not.toHaveAttribute('inert')
    expect(shell).toHaveClass('md:block', 'md:opacity-100', 'md:transition-none')
    const homeLink = within(screen.getByRole('navigation', { name: 'Documentation' })).getByRole('link', {
      name: 'Getting started',
    })
    homeLink.focus()
    act(() => media.set(false))
    expect(shell).toHaveAttribute('aria-hidden', 'true')
    expect(shell).toHaveAttribute('inert')
    expect(menuButton).toHaveFocus()
    act(() => media.set(true))
    expect(shell).not.toHaveAttribute('aria-hidden')
    expect(shell).not.toHaveAttribute('inert')
  })

  it('renders a component page with Preview/Code tabs, lazy source and Storybook link', async () => {
    visit('/components/button/')
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Button')
    expect(screen.getByText('ButtonProps')).toBeInTheDocument()
    expect(document.body.textContent).toContain("ComponentProps<'button'>")
    expect(screen.getAllByRole('columnheader', { name: content.ui.propsName }).length).toBeGreaterThan(0)
    expect(screen.getByRole('link', { name: content.ui.storybookLinkLabel })).toHaveAttribute(
      'href',
      'https://macrox-pro.github.io/minis/storybook/?path=/docs/actions-button--docs',
    )
    const card = await waitFor(() => {
      const node = document.querySelector<HTMLElement>('[data-story="Default"]')
      expect(node).not.toBeNull()
      return node as HTMLElement
    })
    const previewSurface = card.querySelector('[data-slot="surface"]')
    expect(previewSurface).not.toBeNull()
    expect(previewSurface).not.toHaveClass('transform-gpu')
    const tablist = within(card).getByRole('tablist', { name: 'Default Preview and code' })
    expect(tablist).toBeInTheDocument()
    expect(within(card).getByRole('tab', { name: content.ui.preview })).toHaveAttribute('aria-selected', 'true')
    expect(card.querySelectorAll('[role="tabpanel"]')).toHaveLength(1)
    expect(card.querySelector('[role="region"]')).toBeNull()
    expect(card.querySelector('pre')).toBeNull()

    fireEvent.click(within(card).getByRole('tab', { name: content.ui.code }))
    expect(within(card).getByRole('tab', { name: content.ui.code })).toHaveAttribute('aria-selected', 'true')
    expect(card.querySelectorAll('[role="tabpanel"]')).toHaveLength(1)
    const region = await within(card).findByRole('region', { name: `TSX source: ${content.ui.codeLabel}` })
    const source = await waitFor(() => {
      const code = region.querySelector('pre code')
      expect(code).not.toBeNull()
      return code as HTMLElement
    })
    expect(source.textContent).toContain("from '@macrox-pro/minis'")

    fireEvent.click(within(card).getByRole('tab', { name: content.ui.preview }))
    expect(card.querySelector('[role="region"]')).toBeNull()
    expect(within(card).getByRole('tab', { name: content.ui.preview })).toHaveAttribute('aria-selected', 'true')

    expect(
      screen.getByRole('navigation', { name: 'Button navigation' }).querySelector('svg[aria-hidden="true"]'),
    ).not.toBeNull()
    const storybookLink = screen
      .getAllByRole('link', { name: content.ui.storybookLinkLabel })
      .find(
        (link) =>
          link.getAttribute('href') === 'https://macrox-pro.github.io/minis/storybook/?path=/docs/actions-button--docs',
      )
    expect(storybookLink?.querySelector('svg')).toHaveClass('tabler-icon-brand-storybook')
  })

  it('groups the catalog with counts, purpose copy, permalinks and nested partOf children', () => {
    visit('/components/')
    render(<App />)
    const formHeading = screen.getByRole('heading', { level: 2, name: 'Forms' })
    expect(formHeading).toHaveAttribute('id', 'group-forms')
    expect(formHeading).toHaveAttribute('data-doc-heading', 'true')
    expect(screen.getByRole('link', { name: 'Link to Forms' })).toHaveAttribute('href', '#group-forms')
    const navigationHeading = screen.getByRole('heading', { level: 2, name: 'Navigation' })
    expect(navigationHeading).toHaveAttribute('id', 'group-navigation')
    expect(document.body.textContent).not.toContain('Navigation (in-app)')

    const breadcrumbsCard = document.querySelector('[data-component="Breadcrumbs"]') as HTMLElement
    expect(breadcrumbsCard).not.toBeNull()
    const nestedPart = breadcrumbsCard.querySelector<HTMLAnchorElement>('a[href$="/components/breadcrumbs-separator/"]')
    expect(nestedPart).not.toBeNull()
    expect(nestedPart).toHaveAccessibleName('BreadcrumbsSeparator')
    expect(document.querySelector('[data-component="BreadcrumbsSeparator"]')).toBeNull()
    expect(screen.getByRole('link', { name: 'BreadcrumbsSeparator' })).toBe(nestedPart)

    const nativeSelectCard = document.querySelector('[data-component="NativeSelect"]')
    const multiSelectCard = document.querySelector('[data-component="MultiSelect"]')
    expect(nativeSelectCard).not.toBeNull()
    expect(multiSelectCard).not.toBeNull()
  })

  it('renders permalink controls, a right-side TOC from rendered headings and an active IntersectionObserver section', async () => {
    installIntersectionObserver()
    visit('/components/button/')
    render(<App />)

    for (const id of ['props', 'examples', 'accessibility']) {
      const heading = document.querySelector<HTMLElement>(`h2[id="${id}"]`)
      expect(heading, `missing section heading ${id}`).not.toBeNull()
      expect(heading).toHaveAttribute('data-doc-heading', 'true')
      expect(heading?.className).toContain('scroll-mt-[calc(')
    }
    expect(screen.getByRole('link', { name: 'Link to Props' })).toHaveAttribute('href', '#props')
    expect(screen.getByRole('link', { name: 'Link to Examples' })).toHaveAttribute('href', '#examples')
    expect(screen.getByRole('link', { name: 'Link to Accessibility' })).toHaveAttribute('href', '#accessibility')

    const toc = screen.getByRole('complementary', { name: content.ui.onThisPage })
    expect(toc).toHaveClass('hidden', 'xl:sticky')
    const tocLinks = within(toc).getAllByRole('link')
    expect(tocLinks.map((link) => link.textContent)).toEqual(
      expect.arrayContaining(['Props', 'Examples', 'Accessibility']),
    )
    expect(within(toc).getByRole('link', { name: 'Accessibility' })).toHaveAttribute('aria-current', 'location')

    const observer = StubIntersectionObserver.instances.at(-1)!
    expect(observer.options?.rootMargin).toBe('-73px 0px -65% 0px')
    expect(observer.observed.map((node) => node.id)).toEqual(
      expect.arrayContaining(['props', 'examples', 'accessibility']),
    )
    const examples = document.getElementById('examples')!
    act(() => {
      observer.trigger([{ target: examples, isIntersecting: true }])
    })
    expect(within(toc).getByRole('link', { name: 'Examples' })).toHaveAttribute('aria-current', 'location')

    // Navigating to another component cleans up and rebuilds the observer.
    fireEvent.click(screen.getAllByRole('link', { name: 'IconButton' })[0]!)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('IconButton'))
    expect(observer.disconnected).toBe(true)
    expect(StubIntersectionObserver.instances.length).toBeGreaterThan(1)
    const nextObserver = StubIntersectionObserver.instances.at(-1)!
    cleanup()
    expect(nextObserver.disconnected).toBe(true)
  })

  it('scrolls to the hash after render for initial load, push, same-path hash, native hashchange and back/forward', async () => {
    const scrollIntoView = installScrollSpy()
    visit('/components/button/#examples')
    const view = render(<App />)
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled())
    expect(scrollIntoView.mock.instances.at(-1)).toBe(document.getElementById('examples'))

    scrollIntoView.mockClear()
    const toc = screen.getByRole('complementary', { name: content.ui.onThisPage })
    fireEvent.click(within(toc).getByRole('link', { name: 'Props' }))
    expect(window.location.hash).toBe('#props')
    await waitFor(() => expect(scrollIntoView.mock.instances.at(-1)).toBe(document.getElementById('props')))

    // History back/forward between same-path hashes re-scrolls after render.
    scrollIntoView.mockClear()
    act(() => {
      window.history.back()
    })
    await waitFor(() => expect(window.location.hash).toBe('#examples'))
    await waitFor(() => expect(scrollIntoView.mock.instances.at(-1)).toBe(document.getElementById('examples')))
    scrollIntoView.mockClear()
    act(() => {
      window.history.forward()
    })
    await waitFor(() => expect(window.location.hash).toBe('#props'))
    await waitFor(() => expect(scrollIntoView.mock.instances.at(-1)).toBe(document.getElementById('props')))

    // Same-path native hashchange (plain hash-only links) also scrolls post-render.
    scrollIntoView.mockClear()
    window.history.replaceState(null, '', '/components/button/#examples')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    await waitFor(() => expect(scrollIntoView.mock.instances.at(-1)).toBe(document.getElementById('examples')))

    // History traversal back to a nested route anchor returns and scrolls again.
    fireEvent.click(screen.getAllByRole('link', { name: 'IconButton' })[0]!)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('IconButton'))
    scrollIntoView.mockClear()
    act(() => {
      window.history.back()
    })
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Button'))
    await waitFor(() => expect(scrollIntoView.mock.instances.at(-1)).toBe(document.getElementById('examples')))
    view.unmount()
  })

  it('renders no TOC on pages without rendered doc headings', () => {
    visit('/missing-page/')
    render(<App />)
    expect(screen.queryByRole('complementary', { name: content.ui.onThisPage })).not.toBeInTheDocument()
    expect(document.querySelectorAll('[data-doc-heading]')).toHaveLength(0)
  })

  it('keeps guide snippets visible outside Preview/Code tabs', async () => {
    visit('/getting-started/')
    render(<App />)
    const region = await screen.findByRole('region', { name: `Add the package: ${content.ui.codeLabel}` })
    expect(region).toBeInTheDocument()
    expect(screen.queryByRole('tablist', { name: /Add the package/ })).not.toBeInTheDocument()
    await waitFor(() => expect(region.querySelector('pre')).not.toBeNull())
  })

  it('shows a not found page for unknown routes', () => {
    visit('/missing-page/')
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(content.ui.pageNotFound)
  })
})
