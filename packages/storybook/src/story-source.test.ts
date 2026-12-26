// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { expect, it } from 'vitest'

import { storyExamples } from './story-source'

it('typechecks each generated Show code module without Storybook or other stories', async () => {
  const root = resolve(import.meta.dirname, '..')
  const stories = join(root, '.storybook')
  const cache = join(root, 'node_modules/.cache')
  mkdirSync(cache, { recursive: true })
  const dir = mkdtempSync(join(cache, 'examples-'))
  try {
    for (const file of readdirSync(stories).filter((name) => name.endsWith('.stories.tsx'))) {
      const source = readFileSync(join(stories, file), 'utf8')
      const examples = await storyExamples(source, file)
      const raw = source.match(/\.tsx\?raw/g) ?? []
      expect(examples.length + raw.length, file).toBe(source.match(/^export const /gm)?.length)
      for (const { name, code } of examples) {
        expect(code).not.toMatch(/from ['"](@storybook|\.\.)/)
        writeFileSync(join(dir, file.replace('.stories.tsx', '-' + name + '.tsx')), code)
      }
    }
    writeFileSync(
      join(dir, 'tsconfig.json'),
      JSON.stringify({
        extends: join(root, 'tsconfig.json'),
        include: ['*.tsx'],
        compilerOptions: { noUnusedLocals: true },
      }),
    )
    const ts = dirname(createRequire(import.meta.url).resolve('typescript/package.json'))
    execFileSync(process.execPath, [join(ts, 'bin/tsc'), '-p', dir], { stdio: 'inherit' })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}, 30000)
