import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = join(here, '../../../../..')
const minisSrc = join(here, '../..')
const storybookDir = join(repoRoot, 'packages/storybook/.storybook')
const minisPackage = JSON.parse(readFileSync(join(here, '../../../package.json'), 'utf8')) as {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}
const rootPackage = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8')) as {
  devDependencies?: Record<string, string>
}
const storybookPackage = JSON.parse(readFileSync(join(repoRoot, 'packages/storybook/package.json'), 'utf8')) as {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

const demoDeps = ['@tanstack/react-table', 'react-hook-form'] as const

function storyFiles(root: string) {
  return readdirSync(root, { recursive: true })
    .map((name) => join(root, String(name)))
    .filter((file) => file.endsWith('.stories.tsx'))
}

describe('Storybook demo dependencies', () => {
  it('keeps every story in the Storybook app', () => {
    expect(storyFiles(minisSrc)).toEqual([])
    expect(existsSync(join(storybookDir, 'table-tanstack.stories.tsx'))).toBe(true)
    expect(existsSync(join(storybookDir, 'form.stories.tsx'))).toBe(true)
    expect(existsSync(join(storybookDir, 'slider.stories.tsx'))).toBe(true)
    expect(existsSync(join(storybookDir, 'button.stories.tsx'))).toBe(true)
    expect(existsSync(join(storybookDir, 'input.stories.tsx'))).toBe(true)
    expect(existsSync(join(storybookDir, 'icon-button.stories.tsx'))).toBe(true)
    expect(existsSync(join(storybookDir, 'tabbar.stories.tsx'))).toBe(true)
    expect(existsSync(join(storybookDir, 'foundation.stories.tsx'))).toBe(true)
    expect(existsSync(join(storybookDir, 'checkbox.stories.tsx'))).toBe(true)
    expect(existsSync(join(storybookDir, 'table.stories.tsx'))).toBe(true)
    expect(existsSync(join(storybookDir, 'forms-rhf.stories.tsx'))).toBe(false)
    expect(storyFiles(storybookDir).length).toBeGreaterThan(0)
  })

  it('titles the form stories Forms/Form and keeps the example source in the docs panel', () => {
    const source = readFileSync(join(storybookDir, 'form.stories.tsx'), 'utf8')
    expect(source).toContain("title: 'Forms/Form'")
    expect(source).toContain('export const Default')
    expect(source).toContain('export const ReactHookForm')
    expect(source).toContain('<Form')
    expect(source).toContain('docs:')
    expect(source).toContain('code: defaultSource')
    expect(source).toContain('code: reactHookFormSource')
    expect(source).not.toContain('FormsRhfDemo')
    expect(source).not.toContain("title: 'Forms/ReactHookForm'")
  })

  it('resolves TanStack Table and react-hook-form from the Storybook stories', () => {
    const tableRequire = createRequire(join(storybookDir, 'table-tanstack.stories.tsx'))
    const formsRequire = createRequire(join(storybookDir, 'form.stories.tsx'))

    expect(tableRequire.resolve('@tanstack/react-table')).toContain('@tanstack/react-table')
    expect(formsRequire.resolve('react-hook-form')).toContain('react-hook-form')
  })

  it('keeps demo libraries out of @macrox-pro/minis', () => {
    for (const name of demoDeps) {
      expect(minisPackage.dependencies?.[name]).toBeUndefined()
      expect(minisPackage.devDependencies?.[name]).toBeUndefined()
      expect(minisPackage.peerDependencies?.[name]).toBeUndefined()
      expect(storybookPackage.devDependencies?.[name]).toBeDefined()
      expect(rootPackage.devDependencies?.[name]).toBeUndefined()
    }
    expect(minisPackage.dependencies?.['@tabler/icons-react']).toBeUndefined()
    expect(minisPackage.devDependencies?.['@tabler/icons-react']).toBeUndefined()
    expect(minisPackage.peerDependencies?.['@tabler/icons-react']).toBeUndefined()
    expect(storybookPackage.devDependencies?.['@tabler/icons-react']).toBeDefined()
    expect(minisPackage.dependencies?.['@storybook/react-vite']).toBeUndefined()
    expect(minisPackage.devDependencies?.['@storybook/react-vite']).toBeUndefined()
    expect(minisPackage.peerDependencies?.['@storybook/react-vite']).toBeUndefined()
    expect(storybookPackage.devDependencies?.['@storybook/react-vite']).toBeDefined()
  })

  it('matches the installed demo library versions to the Storybook pins', () => {
    const tableRequire = createRequire(join(storybookDir, 'table-tanstack.stories.tsx'))
    const formsRequire = createRequire(join(storybookDir, 'form.stories.tsx'))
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

    expect(tableVersion).toBe(storybookPackage.devDependencies?.['@tanstack/react-table'])
    expect(formsVersion).toBe(storybookPackage.devDependencies?.['react-hook-form'])
  })

  it('does not export a Custom Class story', () => {
    const files = storyFiles(storybookDir)
    expect(files.length).toBeGreaterThan(0)
    for (const file of files) {
      expect(readFileSync(file, 'utf8'), file).not.toContain('CustomClass')
    }
  })

  it('shows Surface and Divider stories and the named story compositions', () => {
    const surface = readFileSync(join(storybookDir, 'surface.stories.tsx'), 'utf8')
    const divider = readFileSync(join(storybookDir, 'divider.stories.tsx'), 'utf8')
    const section = readFileSync(join(storybookDir, 'section.stories.tsx'), 'utf8')
    const actionSheet = readFileSync(join(storybookDir, 'action-sheet.stories.tsx'), 'utf8')
    const popover = readFileSync(join(storybookDir, 'popover.stories.tsx'), 'utf8')
    const split = readFileSync(join(storybookDir, 'split.stories.tsx'), 'utf8')
    const list = readFileSync(join(storybookDir, 'list.stories.tsx'), 'utf8')
    const cell = readFileSync(join(storybookDir, 'cell.stories.tsx'), 'utf8')

    expect(surface).toContain("title: 'Display/Surface'")
    expect(surface).toContain('export const Default')
    expect(surface).toContain('export const Variants')
    expect(surface).toContain("'surface'")
    expect(surface).toContain("'outlined'")
    expect(surface).toContain("'elevated'")
    expect(surface).toContain("'subtle'")
    expect(divider).toContain("title: 'Display/Divider'")
    expect(divider).toContain('export const Default')
    expect(divider).toContain('export const Vertical')
    expect(divider).toContain('export const DecorativeAndSemantic')
    expect(section).toContain('<Surface variant="subtle" className="p-space-2">')
    expect(section).toContain('onClick={() => {}}')
    expect(actionSheet).toContain('<Divider />')
    expect(actionSheet.split('export const InitiallyOpen')[1]).not.toContain('Divider')
    expect(popover).toContain('<Divider />')
    expect(split).toContain('<Divider />')
    expect(split).toContain('className="flex flex-col p-space-2"')
    expect(split).not.toContain('SplitDemo')
    expect(split).toContain('<Split')
    expect(split).toContain('<Cell')
    expect(split).toContain('source: { code }')
    expect(list).toContain('rounded-surface bg-surface p-space-2')
    expect(cell).toContain('rounded-surface bg-surface p-space-2')
  })

  it('imports catalog components from @macrox-pro/minis', () => {
    for (const file of storyFiles(storybookDir)) {
      const source = readFileSync(file, 'utf8')
      expect(source, file).toContain("from '@macrox-pro/minis'")
      expect(source, file).not.toMatch(/from '\.\//)
    }
  })
})
