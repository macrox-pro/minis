import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '../../..')
const indexSource = readFileSync(resolve(here, './index.ts'), 'utf8')
const llmsTxt = readFileSync(resolve(repoRoot, 'docs/llms.txt'), 'utf8')

// Contract scope: runtime value exports from the package root's named export
// lists and direct runtime declarations. Type-only exports (`export type`) are
// documented through generated component docs, not this index.
function exportedRuntimeNames(source: string): string[] {
  const names = new Set<string>()
  for (const match of source.matchAll(/export\s*\{([^}]*)\}/g)) {
    for (const raw of match[1]!.split(',')) {
      const part = raw.trim()
      if (!part) continue
      const name = part
        .split(/\s+as\s+/)
        .at(-1)
        ?.trim()
      if (name) names.add(name)
    }
  }
  for (const match of source.matchAll(/export\s+(?:const|let|function|class|enum)\s+(\w+)/g)) {
    names.add(match[1]!)
  }
  return [...names]
}

describe('docs/llms.txt', () => {
  it('mentions every runtime export from the package root', () => {
    const names = exportedRuntimeNames(indexSource)
    expect(names.length).toBeGreaterThan(0)

    const missing = names.filter((name) => !llmsTxt.includes(name))
    expect(missing, `Names missing from docs/llms.txt: ${missing.join(', ')}`).toEqual([])
  })
})
