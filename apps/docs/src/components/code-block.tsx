import { Badge, Button, Stack, Surface, tv, useMinisTheme } from '@macrox-pro/minis'
import { IconCheck, IconCopy } from '@tabler/icons-react'
import { useEffect, useState } from 'react'
import { createHighlighterCore, createJavaScriptRegexEngine, useShikiHighlighter } from 'react-shiki/core'

import { content } from '../content'
import { DOCS_TIMING } from '../timing'

const highlighter = await createHighlighterCore({
  themes: [import('@shikijs/themes/github-light'), import('@shikijs/themes/github-dark')],
  langs: [import('@shikijs/langs/tsx'), import('@shikijs/langs/bash'), import('@shikijs/langs/css')],
  engine: createJavaScriptRegexEngine(),
})

const SHIKI_OPTIONS = { highlighter } as const

const codeBlockVariants = tv({
  slots: {
    root: 'overflow-hidden',
    header: 'border-b border-border bg-secondary px-space-3 py-space-2',
    titleGroup: 'flex min-w-0 items-center gap-space-2',
    title: 'min-w-0 truncate text-size-caption-1 leading-caption-1 font-weight-2 text-foreground',
    body: 'relative overflow-x-auto bg-surface text-size-caption-1 leading-caption-1 text-foreground [&_pre]:m-0 [&_pre]:bg-transparent! [&_pre]:p-space-3 [&_pre]:font-mono [&_pre]:text-size-caption-1 [&_pre]:leading-caption-1 [&_pre]:focus-visible:ring-2 [&_pre]:focus-visible:ring-ring [&_pre]:focus-visible:ring-inset',
    fallback:
      'm-0 overflow-x-auto bg-transparent p-space-3 font-mono text-size-caption-1 leading-caption-1 whitespace-pre text-foreground',
  },
})

const variants = codeBlockVariants()

export function CodeBlock({
  code,
  title,
  language,
  copyFeedbackDuration,
}: {
  code: string
  title?: string
  language?: string
  copyFeedbackDuration?: number
}) {
  const [copied, setCopied] = useState(false)
  const { colorScheme } = useMinisTheme()
  const theme = colorScheme === 'dark' ? 'github-dark' : 'github-light'
  const highlighted = useShikiHighlighter(code, language ?? 'text', theme, SHIKI_OPTIONS)
  const label = title ?? language ?? 'Code'

  useEffect(() => {
    if (!copied) return undefined
    const delay =
      typeof copyFeedbackDuration === 'number' && Number.isFinite(copyFeedbackDuration) && copyFeedbackDuration >= 0
        ? copyFeedbackDuration
        : DOCS_TIMING.copyFeedback
    const timer = window.setTimeout(() => setCopied(false), delay)
    return () => window.clearTimeout(timer)
  }, [copied, copyFeedbackDuration])

  const copy = () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return
    void navigator.clipboard
      .writeText(code)
      .then(() => setCopied(true))
      .catch(() => setCopied(false))
  }

  return (
    <Surface className={variants.root()} data-language={language}>
      <Stack direction="row" align="center" justify="between" gap="sm" className={variants.header()}>
        <div className={variants.titleGroup()}>
          <span className={variants.title()}>{label}</span>
          {language ? <Badge size="sm">{language}</Badge> : null}
        </div>
        <Button
          variant="secondary"
          size="sm"
          className="border border-border"
          before={copied ? <IconCheck aria-hidden="true" /> : <IconCopy aria-hidden="true" />}
          onClick={copy}
          aria-label={content.ui.copyLabel}
        >
          <span aria-live="polite">{copied ? content.ui.copied : content.ui.copy}</span>
        </Button>
      </Stack>
      <div className={variants.body()} role="region" aria-label={`${label}: ${content.ui.codeLabel}`}>
        {highlighted ?? (
          <pre className={variants.fallback()} tabIndex={0}>
            <code>{code}</code>
          </pre>
        )}
      </div>
    </Surface>
  )
}
