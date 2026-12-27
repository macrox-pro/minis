import { createElement, useEffect } from 'react'
import { addons, types, useGlobals } from 'storybook/manager-api'
import { themes } from 'storybook/theming'

function ThemeSync() {
  const [globals] = useGlobals()
  const colorScheme = globals['colorScheme']

  useEffect(() => {
    // The preview maps `auto` to a dark mock host, so the manager follows suit.
    addons.setConfig({ theme: colorScheme === 'light' ? themes.light : themes.dark })
  }, [colorScheme])

  return null
}

addons.register('macrox-pro/minis-theme-sync', () => {
  addons.add('macrox-pro/minis-theme-sync', {
    type: types.TOOL,
    title: 'Minis theme sync',
    render: () => createElement(ThemeSync),
  })
})
