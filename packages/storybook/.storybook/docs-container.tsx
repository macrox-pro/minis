import { useEffect, useState, type PropsWithChildren } from 'react'
import { DocsContainer } from '@storybook/addon-docs/blocks'
import type { DocsContainerProps } from '@storybook/addon-docs/blocks'
import { GLOBALS_UPDATED } from 'storybook/internal/core-events'
import { themes } from 'storybook/theming'

export function MinisDocsContainer({ context, children }: PropsWithChildren<DocsContainerProps>) {
  const [theme, setTheme] = useState(() => {
    const primaryStory = context.componentStories()[0]
    const colorScheme = primaryStory
      ? context.getStoryContext(primaryStory).globals['colorScheme']
      : context.projectAnnotations.initialGlobals?.['colorScheme']
    return colorScheme === 'light' ? themes.light : themes.dark
  })

  useEffect(() => {
    const onGlobalsUpdated = ({ globals }: { globals: Record<string, unknown> }) => {
      setTheme(globals['colorScheme'] === 'light' ? themes.light : themes.dark)
    }

    context.channel.on(GLOBALS_UPDATED, onGlobalsUpdated)
    return () => context.channel.off(GLOBALS_UPDATED, onGlobalsUpdated)
  }, [context.channel])

  return (
    <DocsContainer context={context} theme={theme}>
      {children}
    </DocsContainer>
  )
}
