import { MinisProvider } from '@macrox-pro/minis'
import type { MinisColorScheme } from '@macrox-pro/minis'
import { useState } from 'react'

import { SiteLayout } from './components/layout'
import { renderPage } from './components/pages'
import { useRoutePath } from './router'

const THEME_STORAGE_KEY = 'minis-docs-color-scheme'

function readStoredScheme(): MinisColorScheme {
  if (typeof window === 'undefined') return 'auto'
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'auto') return stored
  } catch {
    // Storage can be unavailable in restricted webviews.
  }
  return 'auto'
}

function nextScheme(scheme: MinisColorScheme): MinisColorScheme {
  if (scheme === 'auto') return 'light'
  if (scheme === 'light') return 'dark'
  return 'auto'
}

export function App() {
  const route = useRoutePath()
  const [scheme, setScheme] = useState<MinisColorScheme>(readStoredScheme)

  const cycleScheme = () => {
    const next = nextScheme(scheme)
    setScheme(next)
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Storage can be unavailable in restricted webviews.
    }
  }

  return (
    <MinisProvider colorScheme={scheme} syncDocumentTheme className="min-h-dvh">
      <SiteLayout route={route} scheme={scheme} onCycleScheme={cycleScheme}>
        {renderPage(route)}
      </SiteLayout>
    </MinisProvider>
  )
}
