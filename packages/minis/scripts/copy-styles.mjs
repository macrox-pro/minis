import { cpSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const pkgRoot = resolve(import.meta.dirname, '..')
const srcStyles = resolve(pkgRoot, 'src/styles')
const distStyles = resolve(pkgRoot, 'dist/styles')

mkdirSync(distStyles, { recursive: true })
const styles = ['tokens.css', 'transitions.css', 'motion.css', 'accessibility.css']
for (const file of styles) cpSync(resolve(srcStyles, file), resolve(distStyles, file))

// Published entry scans dist/ so consumer Tailwind v4 apps detect every utility class shipped by @macrox-pro/minis.
const publishedEntry = `/* @macrox-pro/minis — Tailwind CSS v4 consumer stylesheet */
@source "../";
${styles.map((file) => `@import "./${file}";`).join('\n')}
`

writeFileSync(resolve(distStyles, 'minis.css'), publishedEntry, 'utf8')
