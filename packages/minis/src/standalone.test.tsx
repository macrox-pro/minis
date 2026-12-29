import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Button, DatePicker, MinisPortal, MinisProvider, Modal, Popover } from './index'

const here = dirname(fileURLToPath(import.meta.url))
const packageRoot = resolve(here, '..')
const distDir = resolve(packageRoot, 'dist')

function isFile(path: string): boolean {
  return existsSync(path) && statSync(path).isFile()
}

function walk(dir: string, include: (path: string) => boolean): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return walk(path, include)
    return include(path) ? [path] : []
  })
}

function importSpecifiers(source: string): string[] {
  const specifiers: string[] = []
  const pattern = /(?:from\s+|import\s*\(\s*|import\s+|require\s*\(\s*)['"]([^'"]+)['"]/g
  for (const match of source.matchAll(pattern)) specifiers.push(match[1] as string)
  return specifiers
}

function relativeGraph(entries: string[], resolveFile: (from: string, specifier: string) => string | undefined) {
  const visited = new Map<string, string>()
  const queue = [...entries]
  while (queue.length > 0) {
    const file = queue.pop() as string
    if (visited.has(file) || !existsSync(file)) continue
    const source = readFileSync(file, 'utf8')
    visited.set(file, source)
    for (const specifier of importSpecifiers(source)) {
      if (!specifier.startsWith('.')) continue
      const next = resolveFile(file, specifier)
      if (next) queue.push(next)
    }
  }
  return visited
}

describe('standalone root package', () => {
  it('renders UI components, pure provider, portals, and overlays without unibridge', async () => {
    render(
      <MinisProvider colorScheme="light" accent="#2563eb">
        <Button>Action</Button>
        <MinisPortal>
          <span data-testid="portaled">Portal</span>
        </MinisPortal>
        <Modal open title="Standalone">
          Body
        </Modal>
      </MinisProvider>,
    )

    expect(screen.getByText('Action')).toBeInTheDocument()
    expect(screen.getByTestId('portaled').closest('[data-minis-portal-root]')).not.toBeNull()
    await waitFor(() => expect(screen.getByRole('dialog', { name: 'Standalone' })).toBeInTheDocument())
  })

  it('renders Popover and DatePicker overlays without unibridge', async () => {
    render(
      <MinisProvider colorScheme="light">
        <Popover trigger={<button type="button">Open</button>}>Panel</Popover>
      </MinisProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Open' }))
    await waitFor(() => expect(screen.getByRole('dialog')).toHaveAttribute('data-slot', 'popover'))
  })

  it('renders the DatePicker overlay without unibridge', async () => {
    render(
      <MinisProvider colorScheme="light">
        <DatePicker locale="en-US" />
      </MinisProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Select date' }))
    await waitFor(() => expect(document.querySelector('[data-slot="popover"], [data-slot="sheet"]')).not.toBeNull())
  })

  it('keeps root source free of @unibridge imports and root-to-unibridge imports', () => {
    const roots = walk(resolve(packageRoot, 'src'), (path) => {
      if (!/\.(?:ts|tsx)$/.test(path)) return false
      if (/\.test\.(?:ts|tsx)$/.test(path)) return false
      const rel = path.slice(packageRoot.length)
      return !rel.includes('/src/unibridge/') && !rel.includes('/src/testing/')
    })
    expect(roots.length).toBeGreaterThan(0)

    const violations = roots.flatMap((file) =>
      importSpecifiers(readFileSync(file, 'utf8'))
        .filter((specifier) => specifier.startsWith('@unibridge/') || specifier.includes('/unibridge'))
        .map((specifier) => `${file}: ${specifier}`),
    )
    expect(violations).toEqual([])
  })

  it('keeps package exports and optional peer metadata aligned with the standalone boundary', () => {
    const pkg = JSON.parse(readFileSync(resolve(packageRoot, 'package.json'), 'utf8')) as {
      exports: Record<string, unknown>
      peerDependenciesMeta?: Record<string, { optional?: boolean }>
    }
    expect(pkg.exports['./unibridge']).toBeDefined()
    expect(pkg.peerDependenciesMeta?.['@unibridge/core']?.optional).toBe(true)
    expect(pkg.peerDependenciesMeta?.['@unibridge/react']?.optional).toBe(true)
  })

  describe.skipIf(!existsSync(distDir))('built artifacts', () => {
    it('keeps root JS entries and shared chunks free of @unibridge imports', () => {
      const resolveJs = (from: string, specifier: string) => resolve(dirname(from), specifier)
      const graph = relativeGraph(
        [resolve(distDir, 'index.js'), resolve(distDir, 'router-tanstack.js')],
        (from, specifier) => {
          const resolved = resolveJs(from, specifier)
          if (isFile(resolved)) return resolved
          if (isFile(`${resolved}.js`)) return `${resolved}.js`
          return undefined
        },
      )
      expect(graph.size).toBeGreaterThan(0)
      for (const [file, source] of graph) {
        expect(source, relative(distDir, file)).not.toMatch(/@unibridge\//)
      }
      expect(existsSync(resolve(distDir, 'unibridge.js'))).toBe(true)
    })

    it('keeps reachable root declaration files free of @unibridge references', () => {
      const resolveTypes = (from: string, specifier: string) => {
        const base = resolve(dirname(from), specifier)
        if (isFile(base)) return base
        if (isFile(`${base}.d.ts`)) return `${base}.d.ts`
        if (isFile(join(base, 'index.d.ts'))) return join(base, 'index.d.ts')
        return undefined
      }
      const graph = relativeGraph(
        [resolve(distDir, 'types/index.d.ts'), resolve(distDir, 'types/navigation/tanstack.d.ts')],
        resolveTypes,
      )
      expect(graph.size).toBeGreaterThan(0)
      for (const [file, source] of graph) {
        expect(source, relative(resolve(distDir, 'types'), file)).not.toMatch(/@unibridge\//)
      }
    })
  })
})
