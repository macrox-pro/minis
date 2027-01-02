import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import minisPackage from '../../../packages/minis/package.json'
import { stubMatchMedia } from '../../../packages/minis/src/testing/media'
import { App } from './app'
import { content } from './content'
import { MINIS_VERSION } from './version'

function visit(path: string) {
  window.history.replaceState(null, '', path)
}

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
  disconnect() {
    this.disconnected = true
  }
  trigger(entries: Array<{ target: Element; isIntersecting: boolean }>) {
    this.callback(entries as unknown as IntersectionObserverEntry[], this as unknown as IntersectionObserver)
  }
}

const originalIntersectionObserver = globalThis.IntersectionObserver
const originalScrollIntoView = Element.prototype.scrollIntoView

beforeEach(() => {
  visit('/')
  window.localStorage.clear()
})

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  vi.unstubAllGlobals()
  globalThis.IntersectionObserver = originalIntersectionObserver
  if (originalScrollIntoView === undefined) Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  else Element.prototype.scrollIntoView = originalScrollIntoView
  vi.restoreAllMocks()
})

describe('docs app shell', () => {
  it('renders the development notice once on each route', () => {
    for (const path of [
      '/',
      '/getting-started/',
      '/theming/',
      '/foundations/',
      '/guides/',
      '/components/',
      '/components/button/',
    ]) {
      cleanup()
      visit(path)
      render(<App />)
      const notices = document.querySelectorAll('[data-slot="development-notice"]')
      expect(notices, path).toHaveLength(1)
      expect(notices[0]?.tagName).toBe('BLOCKQUOTE')
      expect(notices[0]).toHaveAttribute('role', 'note')
      expect(notices[0]).toHaveTextContent(content.ui.developmentNotice)
    }
  })

  it('renders the exact package version once, in the NavBar only', () => {
    render(<App />)
    expect(MINIS_VERSION).toBe(minisPackage.version)
    expect(document.title).toBe(content.title)
    const badge = screen.getByTestId('minis-version')
    expect(badge).toHaveTextContent(`v${MINIS_VERSION}`)
    expect(badge.closest('header')).not.toBeNull()
    expect(badge.closest('header')?.querySelector('img[src="/logo.svg"]')).toHaveAttribute('alt', '')
    expect(screen.getAllByText(`v${MINIS_VERSION}`)).toHaveLength(1)
    const nav = screen.getByRole('navigation', { name: 'Documentation' })
    expect(nav).not.toHaveTextContent(`v${MINIS_VERSION}`)
  })

  it('exposes accessible navigation, external links and disclosure ARIA', () => {
    render(<App />)
    const nav = screen.getByRole('navigation', { name: content.ui.navigationLabel })
    for (const item of content.primaryNav) {
      expect(within(nav).getByRole('link', { name: item.label })).toBeInTheDocument()
    }
    const storybookLinks = screen.getAllByRole('link', { name: content.links.storybook })
    expect(storybookLinks.some((link) => link.getAttribute('href') === content.storybookUrl)).toBe(true)
    const playgroundLinks = screen.getAllByRole('link', { name: content.links.playground })
    expect(playgroundLinks.some((link) => link.getAttribute('href') === content.playgroundUrl)).toBe(true)
    const group = content.groups[0]!
    const summary = within(nav).getByRole('button', { name: new RegExp(`^${group.title}`) })
    const panel = document.getElementById(summary.getAttribute('aria-controls')!)
    expect(summary).toHaveAttribute('aria-expanded', 'false')
    expect(panel).toHaveAttribute('aria-hidden', 'true')
    fireEvent.click(summary)
    expect(summary).toHaveAttribute('aria-expanded', 'true')
    expect(panel).not.toHaveAttribute('aria-hidden')
    expect(panel).not.toHaveAttribute('inert')
    fireEvent.click(summary)
    expect(summary).toHaveAttribute('aria-expanded', 'false')
    expect(panel).toHaveAttribute('aria-hidden', 'true')
  })

  it('marks the active route with aria-current and updates it on navigation', () => {
    visit('/getting-started/')
    render(<App />)
    expect(screen.getByRole('link', { name: 'Getting started' })).toHaveAttribute('aria-current', 'page')
    expect(document.title).toBe('Getting started — MINIS')
    fireEvent.click(screen.getAllByRole('link', { name: 'Theming and tokens' })[0]!)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Theming and tokens')
    expect(document.title).toBe('Theming and tokens — MINIS')
    expect(screen.getAllByRole('link', { name: 'Theming and tokens' })[0]!).toHaveAttribute('aria-current', 'page')
  })

  it('applies light, dark and auto through the theme menu with Shiki sync', async () => {
    render(<App />)
    const themeButton = screen.getByRole('button', { name: 'Color scheme: Auto' })
    expect(themeButton).toHaveAttribute('aria-haspopup', 'menu')
    expect(themeButton).toHaveAttribute('aria-expanded', 'false')
    const controlledMenuId = themeButton.getAttribute('aria-controls')!
    const controlledMenu = document.getElementById(controlledMenuId)!
    expect(controlledMenu).toHaveAttribute('role', 'menu')
    expect(controlledMenu).toHaveAttribute('hidden')
    const selectTheme = async (label: string, current?: HTMLElement) => {
      const openMenu = current ?? (await screen.findByRole('menu', { name: content.ui.themeLabel }))
      fireEvent.click(within(openMenu).getByRole('menuitemradio', { name: label }))
      await waitFor(() => expect(screen.queryByRole('menu', { name: content.ui.themeLabel })).toBeNull())
    }
    fireEvent.click(themeButton)
    let menu = await screen.findByRole('menu', { name: content.ui.themeLabel })
    expect(menu.id).toBe(controlledMenuId)
    expect(menu).toHaveAccessibleName(content.ui.themeLabel)
    expect(menu).not.toHaveAttribute('hidden')
    expect(within(menu).getByRole('separator')).toBeInTheDocument()
    const autoOption = within(menu).getByRole('menuitemradio', { name: content.ui.themeAuto })
    expect(autoOption).toHaveAttribute('aria-checked', 'true')
    await waitFor(() => expect(autoOption).toHaveFocus())
    await selectTheme(content.ui.themeLight, menu)
    expect(themeButton).toHaveAccessibleName('Color scheme: Light')
    expect(themeButton).toHaveAttribute('aria-expanded', 'false')
    expect(themeButton).toHaveAttribute('aria-controls', controlledMenuId)
    expect(document.documentElement.getAttribute('data-minis-theme')).toBe('light')
    expect(window.localStorage.getItem('minis-docs-color-scheme')).toBe('light')
    await waitFor(() => expect(document.querySelector('pre.shiki')).toHaveClass('github-light'))
    fireEvent.click(themeButton)
    menu = await screen.findByRole('menu', { name: content.ui.themeLabel })
    expect(within(menu).getByRole('menuitemradio', { name: content.ui.themeLight })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    await selectTheme(content.ui.themeDark, menu)
    expect(themeButton).toHaveAccessibleName('Color scheme: Dark')
    expect(document.documentElement.getAttribute('data-minis-theme')).toBe('dark')
    expect(window.localStorage.getItem('minis-docs-color-scheme')).toBe('dark')
    await waitFor(() => expect(document.querySelector('pre.shiki')).toHaveClass('github-dark'))
    fireEvent.click(themeButton)
    menu = await screen.findByRole('menu', { name: content.ui.themeLabel })
    await selectTheme(content.ui.themeAuto, menu)
    expect(themeButton).toHaveAccessibleName('Color scheme: Auto')
    expect(document.getElementById(controlledMenuId)).toHaveAttribute('hidden')
    expect(window.localStorage.getItem('minis-docs-color-scheme')).toBe('auto')
  })

  it('navigates the theme menu with keyboard, Escape, outside press and Tab, restoring focus', async () => {
    stubMatchMedia({ md: false })
    render(<App />)
    const themeButton = screen.getByRole('button', { name: 'Color scheme: Auto' })
    const header = themeButton.closest('header')!
    const brandLink = within(header).getByRole('link', { name: /^MINIS/ })
    within(header).getByRole('link', { name: content.links.storybook }).parentElement!.style.display = 'none'
    within(header).getByRole('link', { name: content.links.playground }).parentElement!.style.display = 'none'
    themeButton.focus()
    fireEvent.click(themeButton)
    let menu = await screen.findByRole('menu', { name: content.ui.themeLabel })
    const autoItem = within(menu).getByRole('menuitemradio', { name: content.ui.themeAuto })
    const lightItem = within(menu).getByRole('menuitemradio', { name: content.ui.themeLight })
    const darkItem = within(menu).getByRole('menuitemradio', { name: content.ui.themeDark })
    await waitFor(() => expect(autoItem).toHaveFocus())
    const steps = [
      ['ArrowDown', lightItem],
      ['End', darkItem],
      ['Home', autoItem],
      ['ArrowUp', darkItem],
      ['ArrowDown', autoItem],
      ['ArrowDown', lightItem],
    ] as const
    for (const [key, expected] of steps) {
      fireEvent.keyDown(document.activeElement ?? menu, { key })
      expect(expected).toHaveFocus()
    }
    expect(lightItem).toHaveAttribute('tabindex', '0')
    expect(autoItem).toHaveAttribute('tabindex', '-1')
    fireEvent.keyDown(lightItem, { key: 'Enter' })
    await waitFor(() => expect(themeButton).toHaveFocus())
    expect(document.documentElement.getAttribute('data-minis-theme')).toBe('light')
    fireEvent.click(themeButton)
    menu = await screen.findByRole('menu', { name: content.ui.themeLabel })
    const selectedLight = within(menu).getByRole('menuitemradio', { name: content.ui.themeLight })
    await waitFor(() => expect(selectedLight).toHaveFocus())
    fireEvent.keyDown(selectedLight, { key: 'ArrowDown' })
    const secondDark = within(menu).getByRole('menuitemradio', { name: content.ui.themeDark })
    expect(secondDark).toHaveFocus()
    fireEvent.keyDown(secondDark, { key: ' ' })
    await waitFor(() => expect(themeButton).toHaveFocus())
    expect(document.documentElement.getAttribute('data-minis-theme')).toBe('dark')
    fireEvent.click(themeButton)
    const third = await screen.findByRole('menu', { name: content.ui.themeLabel })
    await waitFor(() => expect(within(third).getByRole('menuitemradio', { name: content.ui.themeDark })).toHaveFocus())
    fireEvent.keyDown(document.activeElement ?? third, { key: 'Escape' })
    await waitFor(() => expect(themeButton).toHaveFocus())
    expect(document.documentElement.getAttribute('data-minis-theme')).toBe('dark')
    fireEvent.click(themeButton)
    await screen.findByRole('menu', { name: content.ui.themeLabel })
    fireEvent.pointerDown(document.body)
    await waitFor(() => expect(themeButton).toHaveFocus())
    fireEvent.click(themeButton)
    await screen.findByRole('menu', { name: content.ui.themeLabel })
    fireEvent.click(themeButton)
    await waitFor(() => expect(themeButton).toHaveAttribute('aria-expanded', 'false'))
    fireEvent.click(themeButton)
    const shiftMenu = await screen.findByRole('menu', { name: content.ui.themeLabel })
    const shiftItem = within(shiftMenu).getByRole('menuitemradio', { name: content.ui.themeDark })
    await waitFor(() => expect(shiftItem).toHaveFocus())
    fireEvent.keyDown(shiftItem, { key: 'Tab', shiftKey: true })
    await waitFor(() => expect(brandLink).toHaveFocus())
    expect(shiftMenu).toHaveAttribute('hidden')
    expect(themeButton).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(themeButton)
    const tabMenu = await screen.findByRole('menu', { name: content.ui.themeLabel })
    const selectedItem = within(tabMenu).getByRole('menuitemradio', { name: content.ui.themeDark })
    await waitFor(() => expect(selectedItem).toHaveFocus())
    fireEvent.keyDown(selectedItem, { key: 'Tab' })
    await waitFor(() => expect(screen.getByRole('button', { name: content.ui.openMenu })).toHaveFocus())
    expect(tabMenu).toHaveAttribute('hidden')
  })

  it('persists the theme across remounts and tolerates unavailable storage', async () => {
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

  it('keeps mobile navigation inert until opened and restores focus on close and breakpoint changes', async () => {
    const media = stubMatchMedia({ md: false })
    render(<App />)
    const shell = screen.getByTestId('docs-sidebar-shell')
    const menuButton = screen.getByRole('button', { name: content.ui.openMenu })
    const shellState = () => [shell.getAttribute('aria-hidden'), shell.hasAttribute('inert')]
    const navLink = (name: string) =>
      within(screen.getByRole('navigation', { name: 'Documentation' })).getByRole('link', { name })
    expect(shellState()).toEqual(['true', true])
    expect(screen.queryByRole('navigation', { name: 'Documentation' })).not.toBeInTheDocument()
    fireEvent.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    expect(menuButton).toHaveAccessibleName(content.ui.closeMenu)
    expect(shellState()).toEqual([null, false])
    navLink('Theming and tokens').focus()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(shellState()).toEqual(['true', true])
    expect(menuButton).toHaveFocus()
    fireEvent.click(menuButton)
    const routeLink = navLink('Theming and tokens')
    routeLink.focus()
    fireEvent.click(routeLink)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Theming and tokens')
    expect(shellState()).toEqual(['true', true])
    expect(menuButton).toHaveFocus()
    fireEvent.click(menuButton)
    fireEvent.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(shellState()).toEqual(['true', true])
    expect(menuButton).toHaveFocus()
    act(() => media.set({ md: true }))
    expect(shellState()).toEqual([null, false])
    navLink('Getting started').focus()
    act(() => media.set({ md: false }))
    expect(shellState()).toEqual(['true', true])
    expect(menuButton).toHaveFocus()
    act(() => media.set({ md: true }))
    expect(shellState()).toEqual([null, false])
  })

  it.each([
    {
      path: '/components/select/',
      page: 'Select',
      storyNames: ['OptionIcons', 'ManyOptions'],
      controlSelector: 'button[data-slot="select"], input[data-slot="select"]',
      openStory: 'ManyOptions',
    },
    {
      path: '/components/multi-select/',
      page: 'MultiSelect',
      storyNames: ['ManyOptions', 'EditableDisabledSelection'],
      controlSelector: 'button[data-slot="multi-select"], input[data-slot="multi-select-input"]',
      openStory: 'ManyOptions',
    },
  ])(
    'loads $page story previews closed and supports explicit open and dismiss',
    async ({ path, page, storyNames, controlSelector, openStory }) => {
      visit(path)
      render(<App />)
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(page)

      await waitFor(() => {
        for (const storyName of storyNames) {
          const card = document.querySelector<HTMLElement>(`[data-story="${storyName}"]`)
          expect(card, `missing ${page} story preview ${storyName}`).not.toBeNull()
          expect(card?.querySelector(controlSelector), `missing mounted control for ${storyName}`).not.toBeNull()
        }
      })

      const controls = storyNames.map((storyName) => {
        const card = document.querySelector<HTMLElement>(`[data-story="${storyName}"]`)
        const control = card?.querySelector<HTMLElement>(controlSelector)
        expect(control).not.toBeNull()
        return control as HTMLElement
      })
      expect(controls.every((control) => control.getAttribute('aria-expanded') !== 'true')).toBe(true)
      expect(document.querySelector('[role="combobox"][aria-expanded="true"]')).toBeNull()
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(controls).not.toContain(document.activeElement)

      const openCard = document.querySelector<HTMLElement>(`[data-story="${openStory}"]`)
      const openControl = openCard?.querySelector<HTMLElement>(controlSelector)
      expect(openControl).not.toBeNull()
      fireEvent.click(openControl as HTMLElement)
      await screen.findByRole('listbox')
      const popup = await screen.findByRole('dialog')
      await waitFor(() => expect(openControl).toHaveAttribute('aria-expanded', 'true'))
      const activeElement = document.activeElement
      expect(activeElement).toBeInstanceOf(HTMLElement)
      fireEvent.keyDown(activeElement as HTMLElement, { key: 'Escape' })
      await waitFor(() => {
        expect(openControl).toHaveAttribute('aria-expanded', 'false')
        expect(popup).toHaveAttribute('data-state', 'closed')
      })
    },
  )

  it('renders a component page with lazy Preview/Code tabs and a Storybook link', async () => {
    visit('/components/button/')
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Button')
    expect(document.title).toBe('Button — MINIS')
    expect(screen.getByRole('link', { name: content.ui.storybookLinkLabel })).toHaveAttribute(
      'href',
      'https://macrox-pro.github.io/minis/storybook/?path=/docs/actions-button--docs',
    )
    const card = await waitFor(() => {
      const node = document.querySelector<HTMLElement>('[data-story="Default"]')
      expect(node).not.toBeNull()
      return node as HTMLElement
    })
    expect(within(card).getByRole('tablist', { name: 'Default Preview and code' })).toBeInTheDocument()
    expect(within(card).getByRole('tab', { name: content.ui.preview })).toHaveAttribute('aria-selected', 'true')
    expect(card.querySelectorAll('[role="tabpanel"]')).toHaveLength(1)
    expect(card.querySelector('[role="region"]')).toBeNull()
    expect(card.querySelector('pre')).toBeNull()
    fireEvent.click(within(card).getByRole('tab', { name: content.ui.code }))
    expect(within(card).getByRole('tab', { name: content.ui.code })).toHaveAttribute('aria-selected', 'true')
    expect(card.querySelectorAll('[role="tabpanel"]')).toHaveLength(1)
    const region = await within(card).findByRole('region', { name: `TSX source: ${content.ui.codeLabel}` })
    await waitFor(() => expect(region.querySelector('pre code')?.textContent).toContain("from '@macrox-pro/minis'"))
    fireEvent.click(within(card).getByRole('tab', { name: content.ui.preview }))
    expect(card.querySelector('[role="region"]')).toBeNull()
    expect(within(card).getByRole('tab', { name: content.ui.preview })).toHaveAttribute('aria-selected', 'true')
  })

  it('renders catalog group permalinks and nested partOf children', () => {
    visit('/components/')
    render(<App />)
    const formHeading = screen.getByRole('heading', { level: 2, name: 'Forms' })
    expect(formHeading).toHaveAttribute('id', 'group-forms')
    expect(formHeading).toHaveAttribute('data-doc-heading', 'true')
    expect(screen.getByRole('link', { name: 'Link to Forms' })).toHaveAttribute('href', '#group-forms')
    const breadcrumbsCard = document.querySelector('[data-component="Breadcrumbs"]') as HTMLElement
    expect(breadcrumbsCard).not.toBeNull()
    const nestedPart = breadcrumbsCard.querySelector<HTMLAnchorElement>('a[href$="/components/breadcrumbs-separator/"]')
    expect(nestedPart).not.toBeNull()
    expect(nestedPart).toHaveAccessibleName('BreadcrumbsSeparator')
    expect(document.querySelector('[data-component="BreadcrumbsSeparator"]')).toBeNull()
    expect(screen.getByRole('link', { name: 'BreadcrumbsSeparator' })).toBe(nestedPart)
  })

  it('builds the TOC from rendered headings and tracks the active section with IntersectionObserver', async () => {
    StubIntersectionObserver.instances = []
    globalThis.IntersectionObserver = StubIntersectionObserver as unknown as typeof IntersectionObserver
    visit('/components/button/')
    render(<App />)
    for (const id of ['props', 'examples', 'accessibility']) {
      const heading = document.querySelector<HTMLElement>(`h2[id="${id}"]`)
      expect(heading, `missing section heading ${id}`).not.toBeNull()
      expect(heading).toHaveAttribute('data-doc-heading', 'true')
    }
    expect(screen.getByRole('link', { name: 'Link to Props' })).toHaveAttribute('href', '#props')
    expect(screen.getByRole('link', { name: 'Link to Examples' })).toHaveAttribute('href', '#examples')
    expect(screen.getByRole('link', { name: 'Link to Accessibility' })).toHaveAttribute('href', '#accessibility')
    const toc = screen.getByRole('complementary', { name: content.ui.onThisPage })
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
    act(() => observer.trigger([{ target: examples, isIntersecting: true }]))
    expect(within(toc).getByRole('link', { name: 'Examples' })).toHaveAttribute('aria-current', 'location')
    fireEvent.click(screen.getAllByRole('link', { name: 'IconButton' })[0]!)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('IconButton'))
    expect(observer.disconnected).toBe(true)
    expect(StubIntersectionObserver.instances.length).toBeGreaterThan(1)
    const nextObserver = StubIntersectionObserver.instances.at(-1)!
    cleanup()
    expect(nextObserver.disconnected).toBe(true)
  })

  it('scrolls to hash targets for initial load, push, history, native hashchange and repeat hash', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    const scrolledTo = (id: string) =>
      waitFor(() => expect(scrollIntoView.mock.instances.at(-1)).toBe(document.getElementById(id)))
    visit('/components/button/#examples')
    render(<App />)
    await scrolledTo('examples')
    scrollIntoView.mockClear()
    const toc = screen.getByRole('complementary', { name: content.ui.onThisPage })
    fireEvent.click(within(toc).getByRole('link', { name: 'Props' }))
    expect(window.location.hash).toBe('#props')
    await scrolledTo('props')
    for (const [method, target] of [
      ['back', 'examples'],
      ['forward', 'props'],
    ] as const) {
      scrollIntoView.mockClear()
      act(() => window.history[method]())
      await waitFor(() => expect(window.location.hash).toBe(`#${target}`))
      await scrolledTo(target)
    }
    scrollIntoView.mockClear()
    window.history.replaceState(null, '', '/components/button/#examples')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    await scrolledTo('examples')
    scrollIntoView.mockClear()
    fireEvent.click(screen.getAllByRole('link', { name: 'IconButton' })[0]!)
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('IconButton'))
    act(() => window.history.back())
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Button'))
    await scrolledTo('examples')
  })

  it('renders guide snippets outside tabs and falls back to not found without a TOC', async () => {
    visit('/getting-started/')
    const view = render(<App />)
    const region = await screen.findByRole('region', { name: `Add the package: ${content.ui.codeLabel}` })
    expect(screen.queryByRole('tablist', { name: /Add the package/ })).not.toBeInTheDocument()
    await waitFor(() => expect(region.querySelector('pre')).not.toBeNull())
    view.unmount()
    visit('/missing-page/')
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(content.ui.pageNotFound)
    expect(document.title).toBe('Page not found — MINIS')
    expect(screen.queryByRole('complementary', { name: content.ui.onThisPage })).not.toBeInTheDocument()
    expect(document.querySelectorAll('[data-doc-heading]')).toHaveLength(0)
  })
})
