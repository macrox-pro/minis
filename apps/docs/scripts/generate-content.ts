import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { isDeepStrictEqual } from 'node:util'

import { components as catalogComponents, groups as catalogGroups } from '../src/content/en/catalog.ts'
import { buildGeneratedContent, readLockedGroups, repoRoot, validateCatalog } from './content-lib.ts'

const write = process.argv.includes('--write')
const generated = await buildGeneratedContent(repoRoot)
const lockedGroups = readLockedGroups(repoRoot)
const errors = validateCatalog({ groups: catalogGroups, components: catalogComponents }, generated, lockedGroups)

const generatedDir = join(repoRoot, 'apps/docs/src/generated')
const storyMeta = Object.fromEntries(
  Object.entries(generated.storyMeta).map(([file, meta]) => [
    file,
    {
      title: meta.title,
      stories: meta.stories.map(({ name, description, hidden }) => ({ name, description, hidden })),
    },
  ]),
)
const outputs = new Map<string, unknown>([
  [join(generatedDir, 'props.json'), generated.props],
  [join(generatedDir, 'sources.json'), generated.sources],
  [join(generatedDir, 'story-meta.json'), storyMeta],
])

if (!write) {
  for (const [path, data] of outputs) {
    const name = path.slice(generatedDir.length + 1)
    if (!existsSync(path)) {
      errors.push(
        `Missing generated file apps/docs/src/generated/${name}. Run yarn workspace @macrox-pro/minis-docs run content`,
      )
      continue
    }
    const current = JSON.parse(readFileSync(path, 'utf8')) as unknown
    if (!isDeepStrictEqual(current, data)) {
      errors.push(
        `Generated file apps/docs/src/generated/${name} is out of date. Run yarn workspace @macrox-pro/minis-docs run content`,
      )
    }
  }
}

if (errors.length) {
  process.stderr.write(
    `Docs content check failed (${errors.length}):\n${errors.map((error) => `- ${error}`).join('\n')}\n`,
  )
  process.exitCode = 1
} else {
  if (write) {
    mkdirSync(generatedDir, { recursive: true })
    for (const [path, data] of outputs) writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`, 'utf8')
  }
  process.stdout.write(
    `Docs content ${write ? 'generated' : 'check passed'}: ${generated.publicComponents.length} components, ${catalogGroups.length} groups, ${Object.keys(generated.sources).length} story modules.\n`,
  )
}
