import { createElement, useEffect } from 'react'
import { addons, types, useGlobals } from 'storybook/manager-api'
import { create } from 'storybook/theming'

const minisLightTheme = create({
  base: 'light',
  brandTitle: 'MINIS',
  brandUrl: 'https://macrox-pro.github.io/minis/',
  brandImage: './logo.svg',
  brandTarget: '_blank',
})

const minisDarkTheme = create({
  base: 'dark',
  brandTitle: 'MINIS',
  brandUrl: 'https://macrox-pro.github.io/minis/',
  brandImage: './logo.svg',
  brandTarget: '_blank',
})

function ThemeSync() {
  const [globals] = useGlobals()
  const colorScheme = globals['colorScheme']

  useEffect(() => {
    // The preview maps `auto` to a dark mock host, so the manager follows suit.
    addons.setConfig({ theme: colorScheme === 'light' ? minisLightTheme : minisDarkTheme })
  }, [colorScheme])

  return null
}

addons.register('macrox-pro/minis-theme-sync', () => {
  addons.add('macrox-pro/minis-theme-sync', {
    type: types.TOOL,
    title: 'MINIS theme sync',
    render: () => createElement(ThemeSync),
  })
})
