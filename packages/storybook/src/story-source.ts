import { readFileSync } from 'node:fs'
import { format } from 'prettier'
import { parseSync, Visitor } from 'vite'
import type { ESTree, Plugin } from 'vite'

import { placementControl, sizeControl, weightControl } from './story.ts'

type Node = ESTree.Node

function properties(node?: Node | null, objects?: Map<string, Node>) {
  const fields = new Map<string, Node>()
  if (node?.type === 'ObjectExpression') {
    for (const prop of node.properties) {
      if (prop.type === 'SpreadElement') {
        if (prop.argument.type !== 'Identifier' || !objects?.has(prop.argument.name))
          throw new Error('Use explicit story properties or provide raw example source')
        for (const [key, value] of properties(objects.get(prop.argument.name))) fields.set(key, value)
        continue
      }
      const key = prop.key
      if (key.type !== 'Identifier' && key.type !== 'Literal') throw new Error('Expected static story keys')
      fields.set(key.type === 'Identifier' ? key.name : String(key.value), prop.value)
    }
  }
  return fields
}

// Follow references through local fixtures and helper components. Keep Storybook
// metadata and unrelated examples out of the module copied from Docs.
function references(code: string) {
  const names = new Set<string>()
  new Visitor({
    Identifier(node) {
      names.add(node.name)
    },
    JSXIdentifier(node) {
      if (/^[A-Z]/.test(node.name)) names.add(node.name)
    },
  }).visit(parseSync('example.tsx', code).program)
  return names
}

export async function storyExamples(source: string, filename: string) {
  const { program } = parseSync(filename, source)
  const text = (node: Node) => source.slice(node.start, node.end)
  const imports = program.body.filter((node) => node.type === 'ImportDeclaration' && !node.source.value.startsWith('.'))
  const locals = new Map<string, string>()
  const objects = new Map<string, Node>()
  if (source.includes("from '../src/portrait'")) {
    locals.set('portrait', readFileSync(new URL('./portrait.ts', import.meta.url), 'utf8'))
  }

  for (const node of program.body) {
    if (node.type === 'VariableDeclaration') {
      const variable = node.declarations[0]
      if (variable?.id.type !== 'Identifier' || !variable.init) continue
      locals.set(variable.id.name, text(node))
      objects.set(variable.id.name, variable.init)
    } else if (node.type === 'FunctionDeclaration' || node.type === 'TSTypeAliasDeclaration') {
      if (node.id) locals.set(node.id.name, text(node))
    }
  }
  const meta = properties(objects.get('meta'))
  let component = meta.get('component')
  while (component?.type === 'TSAsExpression') component = component.expression
  const examples = []
  if (source.includes("from '../src/portrait'")) {
    locals.set('portrait', readFileSync(new URL('./portrait.ts', import.meta.url), 'utf8'))
  }

  for (const node of program.body) {
    if (node.type !== 'ExportNamedDeclaration' || node.declaration?.type !== 'VariableDeclaration') continue
    const variable = node.declaration.declarations[0]
    if (!variable || variable.id.type !== 'Identifier') continue
    const story = properties(variable.init)
    const desc = story.get('parameters')
    if (desc?.type !== 'CallExpression' || !desc.arguments[0]) throw new Error(`Missing desc in ${filename}`)
    if (desc.arguments.length > 1) continue // Explicit ?raw source.
    const render = story.get('render') ?? meta.get('render')
    const args = new Map<string, Node>()
    for (const value of [meta.get('args'), story.get('args')]) {
      const object = value?.type === 'Identifier' ? objects.get(value.name) : value
      for (const [key, prop] of properties(object, objects)) args.set(key, prop)
    }

    const children = args.get('children')
    const attributes = Array.from(args, ([key, value]) => {
      if (key === 'children' && !render) return ''
      if (value.type === 'Literal') {
        if (value.value === true) return key
        if (typeof value.value === 'string' && !/["&\n]/.test(value.value)) return `${key}="${value.value}"`
      }
      return `${key}={${text(value)}}`
    }).join(' ')

    let body: string
    if (render?.type === 'ArrowFunctionExpression' || render?.type === 'FunctionExpression') {
      const block = render.body
      if (!block) throw new Error('Missing render body')
      body = block.type === 'BlockStatement' ? text(block).slice(1, -1) : `return (${text(block)})`
      if (render.params.length && body.includes('args.')) {
        const values = Array.from(args, ([key, value]) => `${JSON.stringify(key)}: ${text(value)}`)
        body = `const args = { ${values.join(',')} } as const\n${body}`
      } else if (render.params.length) body = body.replaceAll('{...args}', () => attributes)
    } else {
      if (component?.type !== 'Identifier') throw new Error(`Missing component in ${filename}`)
      let content = ''
      if (children?.type === 'Literal' && typeof children.value === 'string' && !/[<>{}&\n]/.test(children.value))
        content = children.value
      else if (children)
        content =
          children.type === 'JSXElement' || children.type === 'JSXFragment' ? text(children) : `{${text(children)}}`
      const tag = `<${component.name} ${attributes}`
      body = children ? `return ${tag}>${content}</${component.name}>` : `return ${tag}/>`
    }

    const example = `export default function Example(){\n${body}\n}`
    const needed = references(example)
    for (const name of needed) {
      const declaration = locals.get(name)
      if (declaration) for (const ref of references(declaration)) needed.add(ref)
    }
    const dependencies = []
    for (const entry of imports) {
      if (entry.type !== 'ImportDeclaration') continue
      const names = entry.specifiers.filter((spec) => needed.has(spec.local.name)).map(text)
      if (names.length)
        dependencies.push(
          `import ${entry.importKind === 'type' ? 'type' : ''} { ${names.join(',')} } from '${entry.source.value}'`,
        )
    }
    for (const [name, declaration] of locals) if (needed.has(name)) dependencies.push(declaration)
    let code = [...dependencies, example].join('\n\n')
    for (const [name, control] of Object.entries({ sizeControl, weightControl, placementControl })) {
      code = code.replaceAll(`${name}.options`, `(${JSON.stringify(control.options)} as const)`)
    }
    code = await format(code, { parser: 'typescript', semi: false, singleQuote: true, printWidth: 100 })
    examples.push({ name: variable.id.name, offset: desc.arguments[0].end, code })
  }
  return examples
}

export const storySource: Plugin = {
  name: 'minis-story-source',
  enforce: 'pre',
  async transform(source, id) {
    if (!id.endsWith('.stories.tsx')) return
    for (const { offset, code } of (await storyExamples(source, id)).toReversed()) {
      source = source.slice(0, offset) + ', ' + JSON.stringify(code) + source.slice(offset)
    }
    return { code: source, map: null }
  },
}
