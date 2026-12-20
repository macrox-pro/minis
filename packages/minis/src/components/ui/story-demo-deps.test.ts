import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const here = dirname(fileURLToPath(import.meta.url))
const minisPackage = JSON.parse(readFileSync(join(here, '../../../package.json'), 'utf8')) as {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}
const rootPackage = JSON.parse(readFileSync(join(here, '../../../../../package.json'), 'utf8')) as {
  devDependencies?: Record<string, string>
}

const demoDeps = ['@tanstack/react-table', 'react-hook-form'] as const

describe('Storybook demo dependencies', () => {
  it('resolves TanStack Table and react-hook-form from the Storybook stories', () => {
    const tableRequire = createRequire(join(here, 'table-tanstack.stories.tsx'))
    const formsRequire = createRequire(join(here, 'forms-rhf.stories.tsx'))

    expect(tableRequire.resolve('@tanstack/react-table')).toContain('@tanstack/react-table')
    expect(formsRequire.resolve('react-hook-form')).toContain('react-hook-form')
  })

  it('keeps demo libraries out of core runtime dependencies', () => {
    for (const name of demoDeps) {
      expect(minisPackage.dependencies?.[name]).toBeUndefined()
      expect(minisPackage.peerDependencies?.[name]).toBeUndefined()
      expect(minisPackage.devDependencies?.[name]).toBe(rootPackage.devDependencies?.[name])
    }
  })

  it('matches the installed demo library versions to the declared pins', () => {
    const tableRequire = createRequire(join(here, 'table-tanstack.stories.tsx'))
    const formsRequire = createRequire(join(here, 'forms-rhf.stories.tsx'))
    const tableVersion = (
      JSON.parse(readFileSync(tableRequire.resolve('@tanstack/react-table/package.json'), 'utf8')) as {
        version: string
      }
    ).version
    const formsVersion = (
      JSON.parse(readFileSync(formsRequire.resolve('react-hook-form/package.json'), 'utf8')) as {
        version: string
      }
    ).version

    expect(tableVersion).toBe(minisPackage.devDependencies?.['@tanstack/react-table'])
    expect(formsVersion).toBe(minisPackage.devDependencies?.['react-hook-form'])
  })
})
