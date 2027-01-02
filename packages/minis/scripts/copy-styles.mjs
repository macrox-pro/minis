import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'

const pkgRoot = resolve(import.meta.dirname, '..')
const srcStyles = resolve(pkgRoot, 'src/styles')
const distStyles = resolve(pkgRoot, 'dist/styles')

mkdirSync(distStyles, { recursive: true })
const sourceEntry = readFileSync(resolve(srcStyles, 'minis.css'), 'utf8')
const importDeclarations = [...sourceEntry.matchAll(/^\s*@import\b[^\n]*$/gm)]
const styles = [...sourceEntry.matchAll(/^\s*@import\s+["'](\.\/[^"']+\.css)["'];?\s*$/gm)].map(([, path]) => {
  const file = path.slice(2)
  if (basename(file) !== file) throw new Error(`Published stylesheet imports must be direct files: ${path}`)
  return file
})

if (styles.length === 0 || styles.length !== importDeclarations.length) {
  throw new Error('Every import in src/styles/minis.css must reference a local CSS file.')
}

for (const file of styles) cpSync(resolve(srcStyles, file), resolve(distStyles, file))

// Published entry scans dist/ so consumer Tailwind v4 apps detect every utility class shipped by @macrox-pro/minis.
const publishedEntry = `/* @macrox-pro/minis — Tailwind CSS v4 consumer stylesheet */
@source "../";
${styles.map((file) => `@import "./${file}";`).join('\n')}
`

writeFileSync(resolve(distStyles, 'minis.css'), publishedEntry, 'utf8')
