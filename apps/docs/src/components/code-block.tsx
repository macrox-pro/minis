import { tv } from '@macrox-pro/minis'
import { useEffect, useState } from 'react'

import { content } from '../content'

const codeBlockVariants = tv({
  slots: {
    root: 'overflow-hidden rounded-surface border border-border bg-surface',
    header: 'flex items-center justify-between gap-space-2 border-b border-border bg-secondary px-space-3 py-space-2',
    title: 'min-w-0 truncate text-size-caption-1 leading-caption-1 font-weight-2 text-muted-foreground',
    body: 'overflow-x-auto bg-surface p-space-3 text-size-caption-1 leading-caption-1 text-foreground',
    code: 'font-mono whitespace-pre',
  },
})

const variants = codeBlockVariants()

export function CodeBlock({ code, title, language }: { code: string; title?: string; language?: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return undefined
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return
    void navigator.clipboard
      .writeText(code)
      .then(() => setCopied(true))
      .catch(() => setCopied(false))
  }

  return (
    <div className={variants.root()} data-language={language}>
      <div className={variants.header()}>
        <span className={variants.title()}>{title ?? language ?? 'Code'}</span>
        <button
          type="button"
          onClick={copy}
          aria-label={content.ui.copyLabel}
          className="rounded-control border border-border bg-surface px-space-2 py-1 text-size-caption-2 leading-caption-2 font-weight-2 text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span aria-live="polite">{copied ? content.ui.copied : content.ui.copy}</span>
        </button>
      </div>
      <pre className={variants.body()}>
        <code className={variants.code()}>{code}</code>
      </pre>
    </div>
  )
}
