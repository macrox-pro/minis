import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import minisPackage from '../../../packages/minis/package.json'
import { App } from './app'
import { content } from './content'
import { MINIS_VERSION } from './version'

function visit(path: string) {
  window.history.replaceState(null, '', path)
}

beforeEach(() => {
  visit('/')
  window.localStorage.clear()
})

afterEach(() => {
  cleanup()
  window.localStorage.clear()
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
    for (const component of content.components) {
      expect(screen.getAllByRole('link', { name: component.name }).length).toBeGreaterThanOrEqual(1)
    }
    const storybookLinks = screen.getAllByRole('link', { name: content.links.storybook })
    expect(storybookLinks.some((link) => link.getAttribute('href') === content.storybookUrl)).toBe(true)
    const playgroundLinks = screen.getAllByRole('link', { name: content.links.playground })
    expect(playgroundLinks.some((link) => link.getAttribute('href') === content.playgroundUrl)).toBe(true)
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
    fireEvent.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    expect(menuButton).toHaveAccessibleName(content.ui.closeMenu)
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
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
  })

  it('shows a not found page for unknown routes', () => {
    visit('/missing-page/')
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(content.ui.pageNotFound)
  })
})
