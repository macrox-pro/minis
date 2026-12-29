import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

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

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  restoreMatchMedia?.()
  restoreMatchMedia = undefined
})

describe('docs app shell', () => {
  it('renders the exact package version on the initial render', () => {
    render(<App />)
    expect(MINIS_VERSION).toBe(minisPackage.version)
    expect(screen.getByTestId('minis-version')).toHaveTextContent(`v${MINIS_VERSION}`)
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

  it('cycles light and dark scheme through MinisProvider, syncs code highlighting and exposes mobile menu state', async () => {
    render(<App />)
    const themeButton = screen.getByRole('button', { name: `${content.ui.themeLabel}: auto` })
    expect(themeButton).toHaveTextContent(content.ui.themeAuto)
    expect(themeButton.querySelector('svg[aria-hidden="true"]')).toHaveClass('tabler-icon-sun-moon')
    fireEvent.click(themeButton)
    expect(themeButton).toHaveTextContent(content.ui.themeLight)
    expect(themeButton).toHaveAccessibleName(`${content.ui.themeLabel}: light`)
    fireEvent.click(themeButton)
    expect(themeButton).toHaveTextContent(content.ui.themeDark)
    expect(themeButton).toHaveAccessibleName(`${content.ui.themeLabel}: dark`)
    expect(document.documentElement.getAttribute('data-minis-theme')).toBe('dark')
    await waitFor(() => {
      expect(document.querySelector('pre.shiki')).toHaveClass('github-dark')
    })

    const menuButton = screen.getByRole('button', { name: content.ui.openMenu })
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(menuButton).toHaveAttribute('aria-controls', 'docs-sidebar-nav')
    expect(menuButton.querySelector('svg[aria-hidden="true"]')).toHaveClass('tabler-icon-menu-2')
    const shell = screen.getByTestId('docs-sidebar-shell')
    expect(shell).toHaveClass('grid-rows-[0fr]', 'opacity-0', 'transition-[grid-template-rows,opacity]')
    fireEvent.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    expect(menuButton).toHaveAccessibleName(content.ui.closeMenu)
    expect(menuButton.querySelector('svg[aria-hidden="true"]')).toHaveClass('tabler-icon-x')
    expect(shell).toHaveClass('grid-rows-[1fr]', 'opacity-100')
    expect(shell).not.toHaveClass('docs-sidebar-reveal')
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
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

  it('renders a component page with props from TypeScript types, live source and Storybook link', async () => {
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
    await waitFor(() => {
      expect(document.querySelector('[data-story="Default"]')).not.toBeNull()
    })
    const source = document.querySelector('[data-story="Default"] pre code')
    expect(source?.textContent).toContain("from '@macrox-pro/minis'")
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

  it('shows a not found page for unknown routes', () => {
    visit('/missing-page/')
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(content.ui.pageNotFound)
  })
})
