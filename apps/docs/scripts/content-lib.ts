import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { storyExamples } from '../../../packages/storybook/src/story-source.ts'

export type DocProp = {
  name: string
  type: string
  required: boolean
  description: string
  defaultValue?: string
  kind: 'prop' | 'variant'
}

export type ComponentPropsDoc = {
  component: string
  propsType: string
  inherits: string
  sourceFile: string
  props: DocProp[]
}

export type GeneratedContent = {
  props: Record<string, ComponentPropsDoc>
  sources: Record<string, Record<string, string>>
  storyMeta: Record<
    string,
    {
      title: string
      componentDescription: string
      stories: Array<{ name: string; description: string; source: string; hidden: boolean }>
    }
  >
  publicComponents: string[]
  packageVersion: string
}

const here = dirname(fileURLToPath(import.meta.url))
export const repoRoot = resolve(here, '../../..')

const storybookDir = join(repoRoot, 'packages/storybook/.storybook')
const componentUiDir = join(repoRoot, 'packages/minis/src/components/ui')

function kebabCase(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Find the balanced block starting at an opening character index. Returns end index inclusive. */
function findBalanced(source: string, start: number, open: string, close: string): number {
  let depth = 0
  let quote: string | null = null
  for (let index = start; index < source.length; index += 1) {
    const char = source[index]!
    if (quote) {
      if (char === '\\') {
        index += 1
        continue
      }
      if (char === quote) quote = null
      continue
    }
    if (char === '"' || char === "'" || char === '`') {
      quote = char
      continue
    }
    if (char === '/' && source[index + 1] === '*') {
      const end = source.indexOf('*/', index + 2)
      if (end === -1) return source.length - 1
      index = end + 1
      continue
    }
    if (char === '/' && source[index + 1] === '/') {
      const end = source.indexOf('\n', index + 2)
      if (end === -1) return source.length - 1
      index = end
      continue
    }
    if (char === open) depth += 1
    else if (char === close) {
      depth -= 1
      if (depth === 0) return index
    }
  }
  return source.length - 1
}

/** Split a comma-separated list at top-level depth. */
function splitTopLevel(text: string, separator = ','): string[] {
  const parts: string[] = []
  let depth = 0
  let start = 0
  let quote: string | null = null
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]!
    if (quote) {
      if (char === '\\') index += 1
      else if (char === quote) quote = null
      continue
    }
    if (char === '"' || char === "'" || char === '`') quote = char
    else if ('{(['.includes(char)) depth += 1
    else if ('})]'.includes(char)) depth -= 1
    else if (char === separator && depth === 0) {
      parts.push(text.slice(start, index))
      start = index + 1
    }
  }
  parts.push(text.slice(start))
  return parts
}

/** Read the keys of an object literal at text (excluding nested objects). */
function objectLiteralKeys(source: string, openBrace: number): string[] {
  const end = findBalanced(source, openBrace, '{', '}')
  const body = source.slice(openBrace + 1, end)
  const entries = splitTopLevel(body)
  const keys: string[] = []
  for (const entry of entries) {
    const cleaned = stripLeadingComments(entry).trim()
    if (!cleaned) continue
    const match = cleaned.match(/^(?:'([^']+)'|"([^"]+)"|([A-Za-z_$][\w$]*))\s*:/)
    if (match) keys.push(match[1] ?? match[2] ?? match[3] ?? '')
  }
  return keys
}

function stripLeadingComments(text: string): string {
  return text.replace(/^(?:\s|\/\*[\s\S]*?\*\/|\/\/[^\n]*\n)*/, '')
}

function findObjectAfterKey(source: string, from: number, key: string): number {
  const regex = new RegExp(`(?:^|[\\s,{])${escapeRegExp(key)}\\s*:\\s*\\{`)
  const slice = source.slice(from)
  const match = regex.exec(slice)
  if (!match) return -1
  return from + match.index + match[0].length - 1
}

function resolveRecipeObject(source: string, identifier: string, dir: string, seen = new Set<string>()): string | null {
  if (seen.has(identifier)) return null
  seen.add(identifier)
  const patterns = [
    new RegExp(`const\\s+${escapeRegExp(identifier)}\\s*=\\s*(?:tv|defineVariants)\\(\\s*\\{`),
    new RegExp(`const\\s+${escapeRegExp(identifier)}\\s*=\\s*(?:tv|defineVariants)\\(\\s*([A-Za-z_$][\\w$]*)`),
    new RegExp(`const\\s+${escapeRegExp(identifier)}\\s*=\\s*\\{`),
  ]
  for (const pattern of patterns) {
    const match = pattern.exec(source)
    if (!match) continue
    if (pattern.source.includes('([A-Za-z_$]')) {
      return resolveRecipeObject(source, match[1]!, dir, seen)
    }
    const open = match.index + match[0].length - 1
    const end = findBalanced(source, open, '{', '}')
    return source.slice(open, end + 1)
  }
  // Try local files imported with a relative specifier.
  const importRegex = new RegExp(`import\\s*\\{([^}]+)\\}\\s*from\\s*['"](\\./[^'"]+)['"]`, 'g')
  for (const match of source.matchAll(importRegex)) {
    const names = (match[1] ?? '').split(',').map((name) =>
      name
        .trim()
        .split(/\s+as\s+/)
        .pop()
        ?.trim(),
    )
    if (!names.includes(identifier)) continue
    const importedPath = join(dir, `${match[2]!.replace(/\.tsx?$/, '')}.ts`)
    if (!existsSync(importedPath)) continue
    const nested = resolveRecipeObject(readFileSync(importedPath, 'utf8'), identifier, dirname(importedPath), new Set())
    if (nested) return nested
  }
  return null
}

function variantPropsFromRecipe(source: string, identifier: string, dir: string, omitted: string[]): DocProp[] {
  const objectText = resolveRecipeObject(source, identifier, dir)
  if (!objectText) return []
  const variantsOpen = findObjectAfterKey(objectText, 0, 'variants')
  const defaultsOpen = findObjectAfterKey(objectText, 0, 'defaultVariants')
  const defaults = new Map<string, string>()
  if (defaultsOpen !== -1) {
    const end = findBalanced(objectText, defaultsOpen, '{', '}')
    for (const entry of splitTopLevel(objectText.slice(defaultsOpen + 1, end))) {
      const match = stripLeadingComments(entry)
        .trim()
        .match(/^([A-Za-z_$][\w$]*)\s*:\s*([\s\S]+)$/)
      if (match) defaults.set(match[1]!, match[2]!.trim())
    }
  }
  if (variantsOpen === -1) return []
  const variantsEnd = findBalanced(objectText, variantsOpen, '{', '}')
  const variantBody = objectText.slice(variantsOpen + 1, variantsEnd)
  const props: DocProp[] = []
  for (const entry of splitTopLevel(variantBody)) {
    const cleaned = stripLeadingComments(entry).trim()
    if (!cleaned) continue
    const match = cleaned.match(/^([A-Za-z_$][\w$]*)\s*:\s*([\s\S]+)$/)
    if (!match) continue
    const name = match[1]!
    if (omitted.includes(name)) continue
    const valueText = match[2]!.trim()
    let options: string[] = []
    if (valueText.startsWith('{')) {
      const open = objectText.indexOf(valueText)
      options = objectLiteralKeys(objectText, open)
    } else {
      const ident = valueText.match(/^([A-Za-z_$][\w$]*)/)?.[1]
      if (ident) {
        const resolved = resolveRecipeObject(source, ident, dir)
        if (resolved) options = objectLiteralKeys(resolved, 0)
      }
    }
    const booleanOptions = options.length === 2 && options.includes('true') && options.includes('false')
    const type = booleanOptions
      ? 'boolean'
      : options.length
        ? options.map((option) => `'${option}'`).join(' | ')
        : 'string'
    const defaultValue = defaults.get(name)
    props.push({
      name,
      type,
      required: false,
      description: `Recipe variant (${type}).`,
      ...(defaultValue ? { defaultValue } : {}),
      kind: 'variant',
    })
  }
  return props
}

function extractTypeExpression(source: string, start: number): { text: string; end: number } {
  let depthParen = 0
  let depthBrace = 0
  let depthBracket = 0
  let depthAngle = 0
  let quote: string | null = null
  let index = start
  for (; index < source.length; index += 1) {
    const char = source[index]!
    if (quote) {
      if (char === '\\') index += 1
      else if (char === quote) quote = null
      continue
    }
    if (char === '"' || char === "'" || char === '`') {
      quote = char
      continue
    }
    if (char === '/' && source[index + 1] === '*') {
      const end = source.indexOf('*/', index + 2)
      index = end === -1 ? source.length : end + 1
      continue
    }
    if (char === '/' && source[index + 1] === '/') {
      const end = source.indexOf('\n', index + 2)
      index = end === -1 ? source.length : end
      continue
    }
    if (char === '(') depthParen += 1
    else if (char === ')') depthParen -= 1
    else if (char === '{') depthBrace += 1
    else if (char === '}') depthBrace -= 1
    else if (char === '[') depthBracket += 1
    else if (char === ']') depthBracket -= 1
    else if (char === '<') depthAngle += 1
    else if (char === '>') depthAngle = Math.max(0, depthAngle - 1)
    if (depthParen === 0 && depthBrace === 0 && depthBracket === 0 && depthAngle === 0) {
      if (char === ';') return { text: source.slice(start, index), end: index }
      if (char === '\n') {
        const line = source.slice(start, index).trimEnd()
        const nextLine = source.slice(index + 1).trimStart()
        if (!/[&|=,]$/.test(line) && !nextLine.startsWith('&') && !nextLine.startsWith('|')) {
          return { text: source.slice(start, index), end: index }
        }
      }
    }
  }
  return { text: source.slice(start), end: index }
}

function findTypeAlias(source: string, name: string): string | null {
  const regex = new RegExp(`\\btype\\s+${escapeRegExp(name)}\\s*(?:<[^>{}]*>)?\\s*=`)
  const match = regex.exec(source)
  if (!match) return null
  return extractTypeExpression(source, match.index + match[0].length).text.trim()
}

function cleanJsDoc(raw: string): string {
  return raw
    .replace(/^\/\*\*?/, '')
    .replace(/\*\/$/, '')
    .split('\n')
    .map((line) => line.replace(/^\s*\*\s?/, '').trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}

type ParsedProp = {
  name: string
  type: string
  required: boolean
  description: string
}

/** Parse top-level property members from an object type block (without braces). */
function parseObjectTypeProps(body: string): ParsedProp[] {
  const props: ParsedProp[] = []
  let index = 0
  const length = body.length
  while (index < length) {
    // Skip whitespace, separators and comments, collecting a leading JSDoc.
    let jsdoc = ''
    for (;;) {
      while (index < length && /[\s;,]/.test(body[index]!)) index += 1
      if (body.startsWith('/**', index)) {
        const end = body.indexOf('*/', index + 2)
        if (end === -1) break
        jsdoc = cleanJsDoc(body.slice(index, end + 2))
        index = end + 2
        continue
      }
      if (body.startsWith('//', index)) {
        const end = body.indexOf('\n', index)
        index = end === -1 ? length : end + 1
        continue
      }
      if (body.startsWith('/*', index)) {
        const end = body.indexOf('*/', index + 2)
        index = end === -1 ? length : end + 2
        continue
      }
      break
    }
    if (index >= length) break
    // Capture one member until a top-level newline that ends it or `;`.
    const memberStart = index
    let depthBrace = 0
    let depthParen = 0
    let depthBracket = 0
    let depthAngle = 0
    let quote: string | null = null
    for (; index < length; index += 1) {
      const char = body[index]!
      if (quote) {
        if (char === '\\') index += 1
        else if (char === quote) quote = null
        continue
      }
      if (char === '"' || char === "'" || char === '`') {
        quote = char
        continue
      }
      if (char === '/' && body[index + 1] === '*') {
        const end = body.indexOf('*/', index + 2)
        index = end === -1 ? length : end + 1
        continue
      }
      if (char === '(') depthParen += 1
      else if (char === ')') depthParen -= 1
      else if (char === '{') depthBrace += 1
      else if (char === '}') depthBrace -= 1
      else if (char === '[') depthBracket += 1
      else if (char === ']') depthBracket -= 1
      else if (char === '<') depthAngle += 1
      else if (char === '>') depthAngle = Math.max(0, depthAngle - 1)
      if (depthParen === 0 && depthBrace === 0 && depthBracket === 0 && depthAngle === 0) {
        if (char === ';') {
          index += 1
          break
        }
        if (char === '\n') {
          const memberText = body.slice(memberStart, index).trimEnd()
          const nextText = body.slice(index + 1).trimStart()
          const continued = /[&|=,(<]$/.test(memberText) || /^[|&>]/.test(nextText) || nextText.startsWith('=>')
          if (!continued) {
            index += 1
            break
          }
        }
      }
    }
    const memberText = body.slice(memberStart, index).replace(/;\s*$/, '').trim()
    if (!memberText) continue
    const match = memberText.match(/^(?:readonly\s+)?(?:"([^"]+)"|'([^']+)'|([A-Za-z_$][\w$]*))(\?)?\s*:\s*([\s\S]+)$/)
    if (!match) continue
    const name = match[1] ?? match[2] ?? match[3] ?? ''
    const required = match[4] !== '?'
    const type = match[5]!.replace(/\s+/g, ' ').trim()
    props.push({ name, type, required, description: jsdoc })
  }
  return props
}

function topLevelObjectBlocks(typeExpr: string): string[] {
  const blocks: string[] = []
  for (let index = 0; index < typeExpr.length; index += 1) {
    if (typeExpr[index] !== '{') continue
    // Skip object blocks that appear inside a generic argument inside the same alias? Only top-level in normalized text.
    // Determine nesting using braces only; top-level here means first-level `{` in the alias expression.
    let depth = 0
    for (let before = index - 1; before >= 0; before -= 1) {
      if (typeExpr[before] === '}') depth += 1
      else if (typeExpr[before] === '{') depth -= 1
    }
    if (depth !== 0) continue
    const end = findBalanced(typeExpr, index, '{', '}')
    blocks.push(typeExpr.slice(index + 1, end))
    index = end
  }
  return blocks
}

function stripTopLevelBlocks(expr: string): string {
  let result = ''
  for (let index = 0; index < expr.length; index += 1) {
    if (expr[index] === '{') {
      // Check whether this brace starts at top-level (depth zero).
      let depth = 0
      for (let before = index - 1; before >= 0; before -= 1) {
        if (expr[before] === '}') depth += 1
        else if (expr[before] === '{') depth -= 1
      }
      if (depth === 0) {
        index = findBalanced(expr, index, '{', '}')
        result += ' '
        continue
      }
    }
    result += expr[index]
  }
  return result
}

function splitUnionIntersection(text: string): string[] {
  const parts: string[] = []
  let depthParen = 0
  let depthAngle = 0
  let depthBracket = 0
  let start = 0
  let quote: string | null = null
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]!
    if (quote) {
      if (char === '\\') index += 1
      else if (char === quote) quote = null
      continue
    }
    if (char === '"' || char === "'" || char === '`') quote = char
    else if (char === '(') depthParen += 1
    else if (char === ')') depthParen -= 1
    else if (char === '[') depthBracket += 1
    else if (char === ']') depthBracket -= 1
    else if (char === '>') depthAngle = Math.max(0, depthAngle - 1)
    else if (char === '<') depthAngle += 1
    else if ((char === '&' || char === '|') && depthParen === 0 && depthBracket === 0 && depthAngle === 0) {
      parts.push(text.slice(start, index))
      start = index + 1
    }
  }
  parts.push(text.slice(start))
  return parts.map((part) => part.replace(/\s+/g, ' ').trim()).filter(Boolean)
}

const BUILTIN_TYPE_NAMES = new Set([
  'ComponentProps',
  'VariantProps',
  'Omit',
  'Pick',
  'Record',
  'Partial',
  'Required',
  'ReactNode',
  'JSX',
  'ElementType',
  'CSSProperties',
  'Date',
  'MouseEvent',
  'KeyboardEvent',
  'ChangeEvent',
  'FocusEvent',
  'ReactElement',
  'ReactNode',
  'NoInfer',
  'Tag',
])

function resolveAliasProps(
  source: string,
  expr: string,
  seen: Set<string>,
): { own: ParsedProp[]; variants: Array<{ identifier: string; omitted: string[] }>; inherits: string[] } {
  const own: ParsedProp[] = []
  const variants: Array<{ identifier: string; omitted: string[] }> = []
  const inherits: string[] = []
  const omittedRanges: Array<[number, number]> = []
  for (const match of expr.matchAll(/Omit<\s*VariantProps<typeof\s+(\w+)>\s*,\s*([^>]+)>/g)) {
    const omitted = Array.from(match[2]!.matchAll(/['"]([^'"]+)['"]/g)).map((item) => item[1]!)
    variants.push({ identifier: match[1]!, omitted })
    omittedRanges.push([match.index ?? 0, (match.index ?? 0) + match[0].length])
  }
  for (const match of expr.matchAll(/VariantProps<typeof\s+(\w+)>/g)) {
    const at = match.index ?? 0
    if (omittedRanges.some(([start, end]) => at >= start && at < end)) continue
    variants.push({ identifier: match[1]!, omitted: [] })
  }
  for (const block of topLevelObjectBlocks(expr)) own.push(...parseObjectTypeProps(block))

  const stripped = stripTopLevelBlocks(expr)
    .replace(/Omit<\s*VariantProps<typeof\s+\w+>\s*,[^>]*>/g, ' ')
    .replace(/VariantProps<typeof\s+\w+>/g, ' ')
  const parts = splitUnionIntersection(stripped)
  const resolvedAliases = new Set<string>()
  for (const part of parts) {
    if (part.includes('?')) continue
    if (!/^[A-Za-z_$][\w$]*$/.test(part)) {
      const omittedAlias = part.match(/^Omit<\s*([A-Za-z_$][\w$]*)\s*,\s*([^>]+)>$/)
      if (omittedAlias) {
        const omitted = Array.from(omittedAlias[2]!.matchAll(/["']([^"']+)["']/g), (item) => item[1]!)
        const aliasName = omittedAlias[1]!
        const alias = seen.has(aliasName) ? null : findTypeAlias(source, aliasName)
        if (alias) {
          seen.add(aliasName)
          const nested = resolveAliasProps(source, alias, seen)
          own.push(...nested.own.filter((prop) => !omitted.includes(prop.name)))
          variants.push(
            ...nested.variants.map((variant) => ({ ...variant, omitted: [...variant.omitted, ...omitted] })),
          )
          inherits.push(...nested.inherits)
          continue
        }
      }
      inherits.push(part)
      continue
    }
    if (BUILTIN_TYPE_NAMES.has(part)) {
      // Might be a bare builtin type name in a union; keep it as inherited context.
      inherits.push(part)
      continue
    }
    if (seen.has(part)) continue
    const alias = findTypeAlias(source, part)
    if (!alias) {
      inherits.push(part)
      continue
    }
    seen.add(part)
    resolvedAliases.add(part)
    const nested = resolveAliasProps(source, alias, seen)
    own.push(...nested.own)
    variants.push(...nested.variants)
    inherits.push(...nested.inherits)
  }
  void resolvedAliases
  return { own, variants, inherits }
}

function destructuredDefaults(source: string, componentName: string): Map<string, string> {
  const defaults = new Map<string, string>()
  const functionPattern = new RegExp(`function\\s+${escapeRegExp(componentName)}\\s*\\(\\s*\\{`)
  const match = functionPattern.exec(source)
  if (!match) return defaults
  const open = match.index + match[0].length - 1
  const end = findBalanced(source, open, '{', '}')
  const body = source.slice(open + 1, end)
  for (const entry of splitTopLevel(body)) {
    const cleaned = stripLeadingComments(entry).trim()
    const assign = cleaned.match(/^([A-Za-z_$][\w$]*)\s*=\s*([\s\S]+)$/)
    if (!assign) continue
    const rawDefault = assign[2]!.replace(/\s+/g, ' ').trim()
    if (rawDefault.length <= 36 && !rawDefault.includes('\n')) defaults.set(assign[1]!, rawDefault)
  }
  return defaults
}

function parseComponentProps(
  source: string,
  componentName: string,
  sourceFile: string,
  dir: string,
): ComponentPropsDoc | null {
  const propsType = `${componentName}Props`
  let expr = findTypeAlias(source, propsType)
  if (!expr) {
    // Interface declaration fallback.
    const match = new RegExp(`interface\\s+${escapeRegExp(propsType)}\\s*(?:extends\\s+([^{]+))?\\{`).exec(source)
    if (!match) return null
    const open = match.index + match[0].length - 1
    const end = findBalanced(source, open, '{', '}')
    expr = `${match[1] ? `${match[1]} & ` : ''}${source.slice(open, end + 1)}`
  }
  const resolved = resolveAliasProps(source, expr, new Set([propsType]))
  const defaults = destructuredDefaults(source, componentName)
  const propsByName = new Map<string, DocProp>()
  for (const variant of resolved.variants) {
    for (const prop of variantPropsFromRecipe(source, variant.identifier, dir, variant.omitted)) {
      const existing = propsByName.get(prop.name)
      if (!existing) propsByName.set(prop.name, prop)
      else if (existing.kind === 'variant' && existing.type !== prop.type) {
        existing.type = `${existing.type} | ${prop.type}`
      }
    }
  }
  for (const prop of resolved.own) {
    const existing = propsByName.get(prop.name)
    const defaultValue = defaults.get(prop.name)
    const row: DocProp = {
      name: prop.name,
      type: prop.type,
      required: prop.required,
      description: prop.description,
      ...(defaultValue ? { defaultValue } : {}),
      kind: 'prop',
    }
    if (existing && existing.kind === 'variant') {
      // Own declarations override recipe variant duplicates.
      propsByName.set(prop.name, row)
    } else if (existing) {
      if (existing.type !== row.type) {
        const left = existing.type.includes('=>') ? `(${existing.type})` : existing.type
        const right = row.type.includes('=>') ? `(${row.type})` : row.type
        existing.type = `${left} | ${right}`
      }
      if (!existing.description && row.description) existing.description = row.description
      if (!existing.defaultValue && row.defaultValue) existing.defaultValue = row.defaultValue
      existing.required = existing.required && row.required
    } else {
      propsByName.set(prop.name, row)
    }
  }
  const inherits = Array.from(new Set(resolved.inherits)).join(' & ')
  return {
    component: componentName,
    propsType,
    inherits,
    sourceFile,
    props: [...propsByName.values()],
  }
}

export function readPublicComponents(root = repoRoot): string[] {
  const index = readFileSync(join(root, 'packages/minis/src/components/ui/index.ts'), 'utf8')
  const names: string[] = []
  for (const match of index.matchAll(/export\s*\{([^}]+)\}\s*from/g)) {
    for (const raw of match[1]!.split(',')) {
      const name = raw
        .trim()
        .split(/\s+as\s+/)[0]
        ?.trim()
      if (!name) continue
      if (!/^[A-Z]/.test(name)) continue
      if (name.endsWith('Variants')) continue
      names.push(name)
    }
  }
  return Array.from(new Set(names))
}

function metaBlock(source: string): string {
  const start = source.indexOf('const meta')
  const end = source.indexOf('export default meta')
  if (start === -1) return source
  return source.slice(start, end === -1 ? undefined : end)
}

function storyMetaTitle(source: string): string {
  const block = metaBlock(source)
  const match = block.match(/\btitle:\s*['"]([^'"]+)['"]/)
  return match?.[1] ?? ''
}

function componentStoryDescription(source: string): string {
  const block = metaBlock(source)
  const match = block.match(/description:\s*\{\s*\n\s*component:\s*([\s\S]*?),\s*\n\s*\},/)
  return match ? cleanStringLiteral(match[1]!) : ''
}

function cleanStringLiteral(text: string): string {
  const trimmed = text.trim()
  if (trimmed.startsWith("'") || trimmed.startsWith('"') || trimmed.startsWith('`')) {
    return trimmed.slice(1, -1).replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\s+/g, ' ').trim()
  }
  return trimmed.replace(/\s+/g, ' ').trim()
}

type StoryBlock = { name: string; block: string }

function splitStoryBlocks(source: string): StoryBlock[] {
  const chunks = source.split(/(?=^export const )/m)
  const blocks: StoryBlock[] = []
  for (const chunk of chunks) {
    const match = chunk.match(/^export const (\w+)/)
    if (match) blocks.push({ name: match[1]!, block: chunk })
  }
  return blocks
}

function descCallArgs(block: string): string[] | null {
  const index = block.indexOf('parameters: desc(')
  if (index === -1) {
    const single = block.match(/parameters:\s*desc\(/)
    if (!single) return null
    return descArgsAt(block, single.index! + single[0].length - 1)
  }
  return descArgsAt(block, index + 'parameters: desc('.length - 1)
}

function descArgsAt(block: string, openParen: number): string[] {
  const end = findBalanced(block, openParen, '(', ')')
  return splitTopLevel(block.slice(openParen + 1, end))
}

function storyDescription(source: string, storyName: string): string {
  const block = splitStoryBlocks(source).find((item) => item.name === storyName)?.block
  if (!block) return ''
  const args = descCallArgs(block)
  if (!args) return ''
  return cleanStringLiteral(args[0] ?? '')
}

function explicitRawSources(source: string): Map<string, string> {
  const result = new Map<string, string>()
  const rawImports = new Map<string, string>()
  for (const match of source.matchAll(/import\s+(\w+)\s+from\s+['"]([^'"]+)\?raw['"]/g)) {
    const path = resolve(storybookDir, match[2]!)
    rawImports.set(match[1]!, readFileSync(path, 'utf8'))
  }
  if (!rawImports.size) return result
  for (const { name, block } of splitStoryBlocks(source)) {
    const args = descCallArgs(block)
    if (!args || args.length < 2) continue
    const ident = args[1]!.trim().match(/^([A-Za-z_$][\w$]*)$/)?.[1]
    if (ident && rawImports.has(ident)) result.set(name, rawImports.get(ident)!)
  }
  return result
}

function storyNames(source: string): Array<{ name: string; hidden: boolean }> {
  return splitStoryBlocks(source).map(({ name, block }) => ({
    name,
    hidden: /tags:\s*\[[^\]]*['"]!autodocs['"]/.test(block),
  }))
}

export async function buildGeneratedContent(root = repoRoot): Promise<GeneratedContent> {
  const publicComponents = readPublicComponents(root)
  const packageVersion = (
    JSON.parse(readFileSync(join(root, 'packages/minis/package.json'), 'utf8')) as { version: string }
  ).version
  const props: Record<string, ComponentPropsDoc> = {}
  const sources: Record<string, Record<string, string>> = {}
  const storyMeta: GeneratedContent['storyMeta'] = {}

  // Props declarations from component sources.
  const componentFiles = readdirSync(componentUiDir).filter((file) => file.endsWith('.tsx'))
  const sourceCache = new Map<string, string>()
  for (const file of componentFiles) {
    sourceCache.set(file, readFileSync(join(componentUiDir, file), 'utf8'))
  }
  for (const component of publicComponents) {
    const file = component === 'BreadcrumbsSeparator' ? 'breadcrumbs.tsx' : `${kebabCase(component)}.tsx`
    const source = sourceCache.get(file)
    if (!source) continue
    const doc = parseComponentProps(source, component, `packages/minis/src/components/ui/${file}`, componentUiDir)
    if (doc) props[component] = doc
  }

  // Story modules: metadata, descriptions and extracted TSX sources.
  const storyFiles = readdirSync(storybookDir)
    .filter((file) => file.endsWith('.stories.tsx'))
    .toSorted()
  for (const file of storyFiles) {
    const storyFile = basename(file, '.stories.tsx')
    const fullPath = join(storybookDir, file)
    const source = readFileSync(fullPath, 'utf8')
    const title = storyMetaTitle(source)
    const names = storyNames(source)
    let extracted: Array<{ name: string; code: string }> = []
    try {
      extracted = (await storyExamples(source, fullPath)) as Array<{ name: string; code: string }>
    } catch (error) {
      throw new Error(`Failed to extract story examples from ${file}: ${(error as Error).message}`, { cause: error })
    }
    const rawSources = explicitRawSources(source)
    const sourceMap: Record<string, string> = {}
    for (const entry of extracted) sourceMap[entry.name] = entry.code
    for (const [name, code] of rawSources) sourceMap[name] = code
    sources[storyFile] = sourceMap
    storyMeta[storyFile] = {
      title,
      componentDescription: componentStoryDescription(source),
      stories: names.map(({ name, hidden }) => ({
        name,
        hidden,
        description: storyDescription(source, name),
        source: sourceMap[name] ?? '',
      })),
    }
  }

  return { props, sources, storyMeta, publicComponents, packageVersion }
}

export function readLockedGroups(root = repoRoot): Array<{ title: string }> {
  const readme = readFileSync(join(root, 'docs/components/README.md'), 'utf8')
  const section = readme.split('## Locked groups')[1]?.split(/\n## /)[0] ?? ''
  const groups: Array<{ title: string }> = []
  for (const line of section.split('\n')) {
    const match = line.match(/^\|\s*\d+\s*\|\s*([^|]+?)\s*\|/)
    if (match) groups.push({ title: match[1]!.trim() })
  }
  return groups
}

export type CatalogLike = {
  groups: Array<{ id: string; title: string }>
  components: Array<{
    name: string
    group: string
    storyFile: string
    summary: string
    partOf?: string
  }>
}

export function validateCatalog(
  catalog: CatalogLike,
  generated: GeneratedContent,
  lockedGroups: Array<{ title: string }>,
): string[] {
  const errors: string[] = []
  const lockedTitles = lockedGroups.map((group) => group.title)
  const catalogTitles = catalog.groups.map((group) => group.title)
  if (JSON.stringify(catalogTitles) !== JSON.stringify(lockedTitles)) {
    errors.push(
      `Catalog groups ${JSON.stringify(catalogTitles)} do not match locked groups ${JSON.stringify(lockedTitles)} from docs/components/README.md`,
    )
  }
  const groupIds = new Set(catalog.groups.map((group) => group.id))
  if (groupIds.size !== catalog.groups.length) errors.push('Catalog group ids are not unique')

  const publicSet = new Set(generated.publicComponents)
  const catalogNames = catalog.components.map((component) => component.name)
  const catalogSet = new Set(catalogNames)
  if (catalogSet.size !== catalogNames.length) errors.push('Catalog component names are not unique')
  const missing = generated.publicComponents.filter((name) => !catalogSet.has(name))
  const invented = catalog.components.map((component) => component.name).filter((name) => !publicSet.has(name))
  if (missing.length) errors.push(`Public components missing from docs catalog: ${missing.join(', ')}`)
  if (invented.length) errors.push(`Docs catalog entries are not public components: ${invented.join(', ')}`)

  const referencedStoryFiles = new Set<string>()
  for (const component of catalog.components) {
    if (!groupIds.has(component.group)) {
      errors.push(`${component.name}: unknown catalog group ${component.group}`)
    }
    if (!component.summary.trim()) errors.push(`${component.name}: summary is empty`)
    const props = generated.props[component.name]
    if (!props) {
      errors.push(`${component.name}: no TypeScript props declaration found`)
    } else if (!props.propsType || (!props.inherits && props.props.length === 0)) {
      errors.push(`${component.name}: props reference is empty`)
    }
    referencedStoryFiles.add(component.storyFile)
    const meta = generated.storyMeta[component.storyFile]
    if (!meta) {
      errors.push(`${component.name}: Storybook module ${component.storyFile} does not exist`)
      continue
    }
    const expectedTitle = component.partOf == null
    if (expectedTitle && meta.title !== component.name && !meta.title.endsWith(`/${component.name}`)) {
      errors.push(`${component.name}: story title "${meta.title}" does not match the component`)
    }
    const visible = meta.stories.filter((story) => !story.hidden)
    if (!visible.length) errors.push(`${component.name}: no visible docs story in ${component.storyFile}`)
    for (const story of visible) {
      if (!story.source.trim()) errors.push(`${component.name}: story ${story.name} has no copyable source`)
    }
    if (component.partOf != null) {
      const target = catalog.components.find((item) => item.name === component.partOf)
      if (!target) errors.push(`${component.name}: partOf target ${component.partOf} is not documented`)
      else if (target.storyFile !== component.storyFile) {
        errors.push(`${component.name}: partOf target ${component.partOf} uses a different story module`)
      }
    }
  }

  const overviewFiles = new Set(['foundation', 'typography'])
  for (const storyFile of Object.keys(generated.storyMeta)) {
    if (!referencedStoryFiles.has(storyFile) && !overviewFiles.has(storyFile)) {
      errors.push(`Story module ${storyFile} is not referenced by any catalog component`)
    }
  }
  if (generated.packageVersion !== readPackageVersion(repoRoot)) {
    errors.push('Generated package version does not match packages/minis/package.json')
  }
  return errors
}

function readPackageVersion(root: string): string {
  return (JSON.parse(readFileSync(join(root, 'packages/minis/package.json'), 'utf8')) as { version: string }).version
}
