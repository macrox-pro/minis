import { spawnSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Button, DatePicker, MinisPortal, MinisProvider, Modal, Popover } from './index'

const here = dirname(fileURLToPath(import.meta.url))
const packageRoot = resolve(here, '..')
const repoRoot = resolve(packageRoot, '../..')
const distDir = resolve(packageRoot, 'dist')
const repoNodeModules = resolve(repoRoot, 'node_modules')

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
    await screen.findByRole('dialog', { name: 'Standalone' })
  })

  it('renders Popover and DatePicker overlays without unibridge', async () => {
    const popover = render(
      <MinisProvider colorScheme="light">
        <Popover trigger={<button type="button">Open</button>}>Panel</Popover>
      </MinisProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Open' }))
    const popoverDialog = await screen.findByRole('dialog')
    await act(async () => {})
    expect(popoverDialog).toHaveAttribute('data-slot', 'popover')
    popover.unmount()

    render(
      <MinisProvider colorScheme="light">
        <DatePicker locale="en-US" />
      </MinisProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Select date' }))
    const overlay = await screen.findByRole('dialog')
    await act(async () => {})
    expect(overlay).toHaveAttribute('data-slot', expect.stringMatching(/^(popover|sheet)$/))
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

    it('resolves, typechecks, and renders the copied built package in an isolated consumer without @unibridge', () => {
      const tempDir = mkdtempSync(join(tmpdir(), 'minis-standalone-consumer-'))
      try {
        const nodeModules = join(tempDir, 'node_modules')
        const installed = join(nodeModules, '@macrox-pro', 'minis')
        mkdirSync(installed, { recursive: true })
        cpSync(distDir, join(installed, 'dist'), { recursive: true })
        cpSync(resolve(packageRoot, 'package.json'), join(installed, 'package.json'))

        for (const dependency of ['react', 'react-dom', 'cn', 'tailwind-variants', 'jsdom']) {
          symlinkSync(join(repoNodeModules, dependency), join(nodeModules, dependency), 'dir')
        }
        mkdirSync(join(nodeModules, '@floating-ui'), { recursive: true })
        symlinkSync(join(repoNodeModules, '@floating-ui/react'), join(nodeModules, '@floating-ui/react'), 'dir')
        mkdirSync(join(nodeModules, '@tanstack'), { recursive: true })
        symlinkSync(
          join(repoNodeModules, '@tanstack/react-virtual'),
          join(nodeModules, '@tanstack/react-virtual'),
          'dir',
        )
        mkdirSync(join(nodeModules, '@types'), { recursive: true })
        for (const types of ['react', 'react-dom']) {
          symlinkSync(join(repoNodeModules, '@types', types), join(nodeModules, '@types', types), 'dir')
        }
        writeFileSync(
          join(tempDir, 'package.json'),
          JSON.stringify({ name: 'minis-standalone-consumer', private: true, type: 'module' }, null, 2),
        )

        writeFileSync(
          join(tempDir, 'consumer.mjs'),
          `import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'https://standalone-consumer.test/',
  pretendToBeVisual: true,
})
const media = (query) => ({
  matches: query === '(prefers-color-scheme: dark)',
  media: query,
  onchange: null,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
  dispatchEvent() {
    return false
  },
})
dom.window.matchMedia = media
Object.assign(globalThis, {
  window: dom.window,
  document: dom.window.document,
  HTMLElement: dom.window.HTMLElement,
  Element: dom.window.Element,
  Node: dom.window.Node,
  SVGElement: dom.window.SVGElement,
  Event: dom.window.Event,
  MouseEvent: dom.window.MouseEvent,
  KeyboardEvent: dom.window.KeyboardEvent,
  MutationObserver: dom.window.MutationObserver,
  getComputedStyle: dom.window.getComputedStyle.bind(dom.window),
  requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window),
  cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window),
  matchMedia: media,
  IS_REACT_ACT_ENVIRONMENT: true,
})
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true })

await assert.rejects(import('@unibridge/core'))
await assert.rejects(import('@unibridge/react'))
const React = await import('react')
const { createRoot } = await import('react-dom/client')
const minis = await import('@macrox-pro/minis')
assert.equal('fromUnibridgeThemeColors' in minis, false)
assert.equal('NavBarBackPolicy' in minis, false)
const { Button, MinisBackButtonBridge, MinisPortal, MinisProvider, Modal } = minis
let routerBackCalls = 0
const container = document.createElement('div')
document.body.append(container)
const root = createRoot(container)
await React.act(async () => {
  root.render(
    React.createElement(
      MinisProvider,
      { colorScheme: 'auto', accent: '#2563eb' },
      React.createElement(Button, null, 'Action'),
      React.createElement(MinisBackButtonBridge, {
        adapter: {
          canGoBack: true,
          pathname: '/details',
          back: () => {
            routerBackCalls += 1
          },
        },
      }),
      React.createElement(MinisPortal, null, React.createElement('span', { id: 'portaled' }, 'Portal')),
      React.createElement(
        Modal,
        { open: true, title: 'Standalone' },
        React.createElement('span', { id: 'modal-body' }, 'Body'),
      ),
    ),
  )
})

const rootEl = container.querySelector('[data-minis-root]')
assert.ok(rootEl, 'Minis root should render')
assert.equal(rootEl.getAttribute('data-minis-theme'), 'dark')
assert.equal(document.documentElement.getAttribute('data-minis-theme'), 'dark')
assert.equal(rootEl.style.getPropertyValue('--minis-override-primary'), '#2563eb')
assert.match(container.textContent, /Action/)
const portaled = document.querySelector('#portaled')
assert.ok(portaled, 'portal content should render')
assert.ok(portaled.closest('[data-minis-portal-root]'), 'portal content should use the Minis portal root')
const dialog = document.querySelector('[data-slot="modal"]')
assert.ok(dialog, 'modal dialog should render')
assert.equal(dialog.getAttribute('role'), 'dialog')
assert.equal(routerBackCalls, 0)
await React.act(async () => {
  root.unmount()
})
assert.equal(document.querySelector('[data-minis-portal-root]'), null)
console.log('STANDALONE_CONSUMER_OK')
`,
        )

        writeFileSync(
          join(tempDir, 'consumer.ts'),
          `import { createElement } from 'react'
import { Button, MinisBackButtonBridge, MinisPortal, MinisProvider, Modal } from '@macrox-pro/minis'
import type { MinisProviderProps, NavBarProps } from '@macrox-pro/minis'

const providerProps: MinisProviderProps = { colorScheme: 'auto', accent: '#2563eb', syncDocumentTheme: true }
const navBarProps: NavBarProps = { title: 'Title' }
// @ts-expect-error root MinisProvider has no integration-only props
const invalidProviderProps: MinisProviderProps = { unibridge: {} }
export const element = createElement(
  MinisProvider,
  providerProps,
  createElement(Button, null, 'Action'),
  createElement(MinisPortal, null, createElement('span', null, 'Portal')),
  createElement(Modal, { open: true, title: 'Standalone' }, 'Body'),
  createElement(MinisBackButtonBridge, { adapter: { canGoBack: true, pathname: '/details', back: () => {} } }),
  createElement('div', navBarProps),
  createElement(MinisProvider, invalidProviderProps),
)
`,
        )
        writeFileSync(
          join(tempDir, 'tsconfig.json'),
          JSON.stringify(
            {
              compilerOptions: {
                target: 'ES2022',
                lib: ['ES2023', 'DOM', 'DOM.Iterable'],
                module: 'ESNext',
                moduleResolution: 'Bundler',
                jsx: 'react-jsx',
                strict: true,
                noEmit: true,
                skipLibCheck: false,
                types: [],
              },
              include: ['consumer.ts'],
            },
            null,
            2,
          ),
        )

        const cleanEnv = { ...process.env, NODE_PATH: '' }
        const runtime = spawnSync(process.execPath, [join(tempDir, 'consumer.mjs')], {
          cwd: tempDir,
          encoding: 'utf8',
          env: cleanEnv,
        })
        expect(runtime.status, `${runtime.stdout}\n${runtime.stderr}`).toBe(0)
        expect(runtime.stdout).toContain('STANDALONE_CONSUMER_OK')

        const tscBin = resolve(repoNodeModules, 'typescript/bin/tsc')
        const typecheck = spawnSync(process.execPath, [tscBin, '-p', join(tempDir, 'tsconfig.json')], {
          cwd: tempDir,
          encoding: 'utf8',
          env: cleanEnv,
        })
        expect(typecheck.status, `${typecheck.stdout}\n${typecheck.stderr}`).toBe(0)
      } finally {
        rmSync(tempDir, { recursive: true, force: true })
      }
    }, 30_000)
  })
})
