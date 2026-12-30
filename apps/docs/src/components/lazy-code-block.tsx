import { Skeleton } from '@macrox-pro/minis'
import { lazy, Suspense } from 'react'

const LazyCodeBlock = lazy(async () => {
  const module = await import('./code-block')
  return { default: module.CodeBlock }
})

export function CodePanel({ code, title, language }: { code: string; title?: string; language?: string }) {
  return (
    <Suspense fallback={<Skeleton className="h-24 w-full" />}>
      <LazyCodeBlock code={code} title={title} language={language} />
    </Suspense>
  )
}
