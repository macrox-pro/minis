import { Fragment } from 'react'
import type { ReactNode } from 'react'

import { DocsLink } from '../router'

type RichTextProps = {
  text: string
}

/** Render inline code spans (`code`) and markdown links ([label](href)) from content strings. */
export function RichText({ text }: RichTextProps) {
  const nodes: ReactNode[] = []
  const pattern = /`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = pattern.exec(text))) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index))
    if (match[1] != null) {
      nodes.push(
        <code
          key={`code-${match.index}`}
          className="rounded-control bg-secondary px-space-1 py-0.5 font-mono text-size-caption-1 leading-caption-1 text-foreground"
        >
          {match[1]}
        </code>,
      )
    } else if (match[2] != null && match[3] != null) {
      const label = match[2]
      const href = match[3]
      if (href.startsWith('/') && !href.startsWith('//')) {
        nodes.push(
          <DocsLink
            key={`link-${match.index}`}
            to={href}
            className="text-link underline underline-offset-2 hover:no-underline"
          >
            {label}
          </DocsLink>,
        )
      } else if (href.startsWith('#')) {
        nodes.push(
          <a
            key={`link-${match.index}`}
            href={href}
            className="text-link underline underline-offset-2 hover:no-underline"
          >
            {label}
          </a>,
        )
      } else {
        nodes.push(
          <a
            key={`link-${match.index}`}
            href={href}
            target="_blank"
            rel="noreferrer"
            className="text-link underline underline-offset-2 hover:no-underline"
          >
            {label}
          </a>,
        )
      }
    }
    lastIndex = match.index + match[0].length
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex))
  return (
    <Fragment>
      {nodes.map((node, index) => (
        <Fragment key={index}>{node}</Fragment>
      ))}
    </Fragment>
  )
}

export function RichTextBlock({ text, className }: RichTextProps & { className?: string }) {
  return (
    <p className={className ?? 'm-0 text-size-body leading-text text-foreground'}>
      <RichText text={text} />
    </p>
  )
}
