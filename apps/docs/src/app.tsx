import { MinisProvider } from '@macrox-pro/minis'
import type { MinisColorScheme } from '@macrox-pro/minis'
import { Fragment, useEffect, useState } from 'react'

import { SiteLayout } from './components/layout'
import { renderPage } from './components/pages'
import { documentTitleForRoute } from './content'
import { locationHashId, useLocationSnapshot, useRoutePath } from './router'
import { readStoredScheme, THEME_STORAGE_KEY } from './theme'

export function App() {
  const route = useRoutePath()
  const locationKey = useLocationSnapshot()
  const [scheme, setScheme] = useState<MinisColorScheme>(readStoredScheme)

  const changeScheme = (next: MinisColorScheme) => {
    setScheme(next)
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Storage can be unavailable in restricted webviews.
    }
  }

  useEffect(() => {
    document.title = documentTitleForRoute(route)
  }, [route])

  useEffect(() => {
    const id = locationHashId(locationKey)
    if (!id) return undefined
    // Hash targets render with the route; scroll after the commit of the new location.
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(id)
      if (target && typeof target.scrollIntoView === 'function') target.scrollIntoView()
    })
    return () => window.cancelAnimationFrame(frame)
  }, [locationKey])

  return (
    <MinisProvider colorScheme={scheme} syncDocumentTheme className="min-h-dvh">
      <SiteLayout route={route} locationKey={locationKey} scheme={scheme} onSchemeChange={changeScheme}>
        <Fragment key={route}>{renderPage(route)}</Fragment>
      </SiteLayout>
    </MinisProvider>
  )
}
