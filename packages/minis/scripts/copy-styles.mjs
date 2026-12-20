import { cpSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const pkgRoot = resolve(import.meta.dirname, '..')
const srcStyles = resolve(pkgRoot, 'src/styles')
const distStyles = resolve(pkgRoot, 'dist/styles')

mkdirSync(distStyles, { recursive: true })
cpSync(resolve(srcStyles, 'tokens.css'), resolve(distStyles, 'tokens.css'))
cpSync(resolve(srcStyles, 'transitions.css'), resolve(distStyles, 'transitions.css'))
cpSync(resolve(srcStyles, 'motion.css'), resolve(distStyles, 'motion.css'))

// Published entry scans dist/ so consumer Tailwind v4 apps detect every utility class shipped by @macrox-pro/minis.
const publishedEntry = `/* @macrox-pro/minis — Tailwind CSS v4 consumer stylesheet */
@source "../";
@import "./tokens.css";
@import "./transitions.css";
@import "./motion.css";
`

writeFileSync(resolve(distStyles, 'minis.css'), publishedEntry, 'utf8')
