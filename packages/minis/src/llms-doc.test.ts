import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '../../..')
const indexSource = readFileSync(resolve(here, './index.ts'), 'utf8')
const llmsTxt = readFileSync(resolve(repoRoot, 'docs/llms.txt'), 'utf8')

function exportedNames(source: string): string[] {
  const names: string[] = []
  for (const match of source.matchAll(/export (?:const|function|class|type|interface) (\w+)/g)) {
    names.push(match[1] as string)
  }
  for (const match of source.matchAll(/export \{([^}]+)\}/g)) {
    for (const raw of match[1]!.split(',')) {
      const name = raw.trim().split(/\s+as\s+/)[0]
      if (name) names.push(name)
    }
  }
  return names
}

describe('docs/llms.txt', () => {
  it('mentions every name exported from the package root', () => {
    const names = exportedNames(indexSource)
    expect(names.length).toBeGreaterThan(0)

    const missing = names.filter((name) => !llmsTxt.includes(name))
    expect(missing, `Names missing from docs/llms.txt: ${missing.join(', ')}`).toEqual([])
  })
})
