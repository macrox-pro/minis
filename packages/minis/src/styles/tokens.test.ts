import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { compile } from 'tailwindcss'
import { describe, expect, it } from 'vitest'

const tokensCss = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), 'tokens.css'), 'utf8')
const tailwindThemeCss = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), '../../../../node_modules/tailwindcss/theme.css'),
  'utf8',
)
const normalizedCss = tokensCss.replace(/\s+/g, ' ')

function readDeclaration(property: string): string {
  const escaped = property.replaceAll('-', '\\-')
  const match = normalizedCss.match(new RegExp(`${escaped}:\\s*([^;]+);`))
  expect(match, `Missing declaration for ${property}`).not.toBeNull()
  return match![1]!.trim()
}

describe('tokens.css contract', () => {
  it('declares all 15 host-mapped color tokens with override, --ub-theme-*, and default tiers', () => {
    const mappedTokens: ReadonlyArray<[string, string, string, string]> = [
      ['--minis-background', '--minis-override-background', '--ub-theme-background', '--minis-default-background'],
      [
        '--minis-secondary-background',
        '--minis-override-secondary-background',
        '--ub-theme-secondary-background',
        '--minis-default-secondary-background',
      ],
      ['--minis-surface', '--minis-override-surface', '--ub-theme-section-background', '--minis-default-surface'],
      [
        '--minis-header-background',
        '--minis-override-header-background',
        '--ub-theme-header-background',
        '--minis-default-header-background',
      ],
      ['--minis-bottom-bar', '--minis-override-bottom-bar', '--ub-theme-bottom-bar', '--minis-default-bottom-bar'],
      ['--minis-foreground', '--minis-override-foreground', '--ub-theme-text', '--minis-default-foreground'],
      [
        '--minis-muted-foreground',
        '--minis-override-muted-foreground',
        '--ub-theme-hint',
        '--minis-default-muted-foreground',
      ],
      ['--minis-subtitle', '--minis-override-subtitle', '--ub-theme-subtitle', '--minis-default-subtitle'],
      [
        '--minis-section-header',
        '--minis-override-section-header',
        '--ub-theme-section-header-text',
        '--minis-default-section-header',
      ],
      ['--minis-primary', '--minis-override-primary', '--ub-theme-button', '--minis-default-primary'],
      [
        '--minis-primary-foreground',
        '--minis-override-primary-foreground',
        '--ub-theme-button-text',
        '--minis-default-primary-foreground',
      ],
      ['--minis-accent', '--minis-override-accent', '--ub-theme-accent-text', '--minis-default-accent'],
      ['--minis-link', '--minis-override-link', '--ub-theme-link', '--minis-default-link'],
      ['--minis-destructive', '--minis-override-destructive', '--ub-theme-destructive', '--minis-default-destructive'],
      ['--minis-border', '--minis-override-border', '--ub-theme-separator', '--minis-default-border'],
    ]

    for (const [token, overrideVar, hostVar, defaultVar] of mappedTokens) {
      const value = readDeclaration(token)
      expect(value).toContain(overrideVar)
      expect(value).toContain(hostVar)
      expect(value).toContain(defaultVar)
    }
  })

  it('keeps accent-foreground, destructive-foreground, success, success-foreground, and ring outside --ub-theme-*', () => {
    const accentFg = readDeclaration('--minis-accent-foreground')
    expect(accentFg).toContain('--minis-override-accent-foreground')
    expect(accentFg).toContain('--minis-default-accent-foreground')
    expect(accentFg).not.toContain('--ub-theme-')

    const destructiveFg = readDeclaration('--minis-destructive-foreground')
    expect(destructiveFg).toContain('--minis-override-destructive-foreground')
    expect(destructiveFg).toContain('--minis-default-destructive-foreground')
    expect(destructiveFg).not.toContain('--ub-theme-')

    const success = readDeclaration('--minis-success')
    expect(success).toContain('--minis-override-success')
    expect(success).toContain('--minis-default-success')
    expect(success).not.toContain('--ub-theme-')

    const successFg = readDeclaration('--minis-success-foreground')
    expect(successFg).toContain('--minis-override-success-foreground')
    expect(successFg).toContain('--minis-default-success-foreground')
    expect(successFg).not.toContain('--ub-theme-')

    expect(readDeclaration('--minis-ring')).toBe('var(--minis-override-ring, var(--minis-accent))')
  })

  it('aliases each --minis-safe-* to --ub-safe-* then env(safe-area-inset-*, 0px)', () => {
    for (const edge of ['top', 'right', 'bottom', 'left'] as const) {
      expect(tokensCss).toContain(`--minis-safe-${edge}: var(--ub-safe-${edge}, env(safe-area-inset-${edge}, 0px));`)
    }
  })

  it('keeps light and dark color-scheme with different --minis-default-background values', () => {
    expect(tokensCss).toMatch(/:root\s*\{[^}]*color-scheme:\s*light;/s)
    expect(tokensCss).toMatch(/:root\s*\{[^}]*--minis-default-background:\s*#ffffff;/s)
    expect(tokensCss).toMatch(/\[data-minis-theme='dark'\]\s*\{[^}]*color-scheme:\s*dark;/s)
    expect(tokensCss).toMatch(/\[data-minis-theme='dark'\]\s*\{[^}]*--minis-default-background:\s*#09090b;/s)
  })

  it('maps @theme inline utilities to --minis-* tokens including safe spacings', () => {
    expect(tokensCss).toContain('--color-background: var(--minis-background);')
    expect(tokensCss).toContain('--color-secondary: var(--minis-secondary-background);')
    expect(tokensCss).toContain('--color-surface: var(--minis-surface);')
    expect(tokensCss).toContain('--color-header: var(--minis-header-background);')
    expect(tokensCss).toContain('--color-bottom-bar: var(--minis-bottom-bar);')
    expect(tokensCss).toContain('--color-foreground: var(--minis-foreground);')
    expect(tokensCss).toContain('--color-muted-foreground: var(--minis-muted-foreground);')
    expect(tokensCss).toContain('--color-subtitle: var(--minis-subtitle);')
    expect(tokensCss).toContain('--color-section-header: var(--minis-section-header);')
    expect(tokensCss).toContain('--color-primary: var(--minis-primary);')
    expect(tokensCss).toContain('--color-primary-foreground: var(--minis-primary-foreground);')
    expect(tokensCss).toContain('--color-accent: var(--minis-accent);')
    expect(tokensCss).toContain('--color-accent-foreground: var(--minis-accent-foreground);')
    expect(tokensCss).toContain('--color-link: var(--minis-link);')
    expect(tokensCss).toContain('--color-destructive: var(--minis-destructive);')
    expect(tokensCss).toContain('--color-destructive-foreground: var(--minis-destructive-foreground);')
    expect(tokensCss).toContain('--color-success: var(--minis-success);')
    expect(tokensCss).toContain('--color-success-foreground: var(--minis-success-foreground);')
    expect(tokensCss).toContain('--color-border: var(--minis-border);')
    expect(tokensCss).toContain('--color-ring: var(--minis-ring);')
    expect(tokensCss).toContain('--spacing-safe-top: var(--minis-safe-top);')
    expect(tokensCss).toContain('--spacing-safe-right: var(--minis-safe-right);')
    expect(tokensCss).toContain('--spacing-safe-bottom: var(--minis-safe-bottom);')
    expect(tokensCss).toContain('--spacing-safe-left: var(--minis-safe-left);')
  })
})

const ROLES = ['control', 'surface'] as const
const SIZE_NAMES = [
  'control-sm',
  'control-md',
  'control-lg',
  'avatar-sm',
  'avatar-md',
  'avatar-lg',
  'icon-sm',
  'icon-md',
  'icon-lg',
] as const
const RADIUS_VALUES: Record<(typeof ROLES)[number], string> = {
  control: '0.5rem',
  surface: '0.75rem',
}
const SIZE_VALUES: Record<(typeof SIZE_NAMES)[number], string> = {
  'control-sm': '2rem',
  'control-md': '2.5rem',
  'control-lg': '3rem',
  'avatar-sm': '1.5rem',
  'avatar-md': '2.5rem',
  'avatar-lg': '3rem',
  'icon-sm': '1rem',
  'icon-md': '1.25rem',
  'icon-lg': '1.5rem',
}

const TYPE_ROLES = [
  'large-title',
  'title-1',
  'title-2',
  'title-3',
  'headline',
  'text',
  'subheadline-1',
  'subheadline-2',
  'caption-1',
  'caption-2',
] as const
type TypeRole = (typeof TYPE_ROLES)[number]
const FONT_SIZE_VALUES: Record<TypeRole, string> = {
  'large-title': '2.125rem',
  'title-1': '1.75rem',
  'title-2': '1.5rem',
  'title-3': '1.25rem',
  headline: '1.1875rem',
  text: '1.0625rem',
  'subheadline-1': '1rem',
  'subheadline-2': '0.9375rem',
  'caption-1': '0.8125rem',
  'caption-2': '0.6875rem',
}
const LINE_HEIGHT_VALUES: Record<TypeRole, string> = {
  'large-title': '2.625rem',
  'title-1': '2.25rem',
  'title-2': '2rem',
  'title-3': '1.5rem',
  headline: '1.75rem',
  text: '1.625rem',
  'subheadline-1': '1.5rem',
  'subheadline-2': '1.375rem',
  'caption-1': '1.25rem',
  'caption-2': '1rem',
}
const WEIGHT_STEPS = ['1', '2', '3'] as const
const FONT_WEIGHT_VALUES: Record<(typeof WEIGHT_STEPS)[number], string> = {
  '1': '700',
  '2': '600',
  '3': '400',
}

function block(pattern: RegExp): string {
  const match = normalizedCss.match(pattern)
  expect(match, `Missing block ${pattern}`).not.toBeNull()
  return match![1]!
}

function readDeclarationInBlock(blockText: string, property: string): string {
  const escaped = property.replaceAll('-', '\\-')
  const match = blockText.match(new RegExp(`${escaped}:\\s*([^;]+);`))
  expect(match, `Missing declaration for ${property} in block`).not.toBeNull()
  return match![1]!.trim()
}

describe('tokens.css radius and size', () => {
  const rootBlock = block(/(?:^|\s):root \{([^}]*)\}/)
  const darkBlock = block(/\.dark, \[data-minis-theme='dark'\] \{([^}]*)\}/)
  const scopedBlock = block(
    /:root, \[data-minis-root\], \[data-minis-portal-root\], \.dark, \[data-minis-theme\] \{([^}]*)\}/,
  )
  const themeBlock = block(/@theme inline \{([^}]*)\}/)

  it('declares radius defaults on :root with approved values and only the control and surface roles', () => {
    for (const role of ROLES) {
      expect(readDeclarationInBlock(rootBlock, `--minis-default-radius-${role}`)).toBe(RADIUS_VALUES[role])
    }

    const radiusDefaultNames = [...tokensCss.matchAll(/--minis-default-radius-([a-z0-9-]+):/g)].map((m) => m[1])
    expect(radiusDefaultNames.toSorted()).toEqual([...ROLES].toSorted())
  })

  it('declares nine size defaults on :root with approved values and only control, avatar, icon x sm, md, lg', () => {
    for (const name of SIZE_NAMES) {
      expect(readDeclarationInBlock(rootBlock, `--minis-default-size-${name}`)).toBe(SIZE_VALUES[name])
    }

    const sizeDefaultNames = [...tokensCss.matchAll(/--minis-default-size-([a-z0-9-]+):/g)].map((m) => m[1])
    expect(sizeDefaultNames.toSorted()).toEqual([...SIZE_NAMES].toSorted())
  })

  it('orders size defaults sm < md < lg within each family in one unit', () => {
    const remPattern = /^(\d*\.?\d+)rem$/

    for (const name of SIZE_NAMES) {
      const value = readDeclarationInBlock(rootBlock, `--minis-default-size-${name}`)
      expect(value).toMatch(remPattern)
    }

    function parseRem(name: (typeof SIZE_NAMES)[number]): number {
      const value = readDeclarationInBlock(rootBlock, `--minis-default-size-${name}`)
      const match = value.match(remPattern)
      return Number(match![1])
    }

    expect(parseRem('control-sm')).toBeLessThan(parseRem('control-md'))
    expect(parseRem('control-md')).toBeLessThan(parseRem('control-lg'))
    expect(parseRem('avatar-sm')).toBeLessThan(parseRem('avatar-md'))
    expect(parseRem('avatar-md')).toBeLessThan(parseRem('avatar-lg'))
    expect(parseRem('icon-sm')).toBeLessThan(parseRem('icon-md'))
    expect(parseRem('icon-md')).toBeLessThan(parseRem('icon-lg'))
  })

  it('keeps radius and size defaults out of the dark block', () => {
    expect(darkBlock).not.toContain('--minis-default-radius-')
    expect(darkBlock).not.toContain('--minis-default-size-')
  })

  it('resolves each radius role as override then default with no host tier inside the scoped block', () => {
    for (const role of ROLES) {
      const value = readDeclarationInBlock(scopedBlock, `--minis-radius-${role}`).replace(/\s+/g, '')
      expect(value).toBe(`var(--minis-override-radius-${role},var(--minis-default-radius-${role}))`)
      expect(value).not.toContain('--ub-')
    }
  })

  it('resolves each size token as override then default with no host tier inside the scoped block', () => {
    for (const name of SIZE_NAMES) {
      const value = readDeclarationInBlock(scopedBlock, `--minis-size-${name}`).replace(/\s+/g, '')
      expect(value).toBe(`var(--minis-override-size-${name},var(--minis-default-size-${name}))`)
      expect(value).not.toContain('--ub-')
    }
  })

  it('maps @theme inline --radius-control and --radius-surface to --minis-radius-*', () => {
    expect(themeBlock).toContain('--radius-control: var(--minis-radius-control);')
    expect(themeBlock).toContain('--radius-surface: var(--minis-radius-surface);')
  })

  it('maps @theme inline --spacing-<family>-<step> to --minis-size-<family>-<step>', () => {
    for (const name of SIZE_NAMES) {
      const [family, step] = name.split('-') as [string, string]
      expect(themeBlock).toContain(`--spacing-${family}-${step}: var(--minis-size-${name});`)
    }
  })

  it('adds no other --radius-* or --spacing-* theme keys', () => {
    const radiusNames = [...themeBlock.matchAll(/--radius-([a-z0-9-]+):/g)].map((m) => m[1])
    expect(radiusNames.toSorted()).toEqual([...ROLES].toSorted())

    const spacingNames = [...themeBlock.matchAll(/--spacing-([a-z0-9-]+):/g)].map((m) => m[1])
    const expectedSpacing = [
      'safe-top',
      'safe-right',
      'safe-bottom',
      'safe-left',
      ...SIZE_NAMES,
      'space-1',
      'space-2',
      'space-3',
      'space-4',
      'space-5',
      'space-6',
      'padding-control-sm',
      'padding-control-md',
      'padding-control-lg',
      'gap-control-sm',
      'gap-control-md',
      'gap-control-lg',
    ]
    expect(spacingNames.toSorted()).toEqual([...expectedSpacing].toSorted())
    expect(themeBlock).toContain('--spacing-control-md: var(--minis-size-control-md);')
    expect(themeBlock).not.toContain('--spacing-control-md: var(--minis-padding-control-md);')
  })

  it('declares no circle radius token', () => {
    expect(tokensCss).not.toMatch(/radius-(full|circle|round)/)
  })

  it('generates rounded-*, h-control-*, size-avatar-*, size-icon-* utilities from tokens.css', async () => {
    const compiler = await compile(`${tokensCss}\n@tailwind utilities;`)
    const out = compiler
      .build([
        'rounded-control',
        'rounded-surface',
        'h-control-sm',
        'h-control-md',
        'h-control-lg',
        'size-avatar-sm',
        'size-avatar-md',
        'size-avatar-lg',
        'size-icon-sm',
        'size-icon-md',
        'size-icon-lg',
      ])
      .replace(/\s+/g, ' ')

    expect(out).toContain('.rounded-control { border-radius: var(--minis-radius-control); }')
    expect(out).toContain('.rounded-surface { border-radius: var(--minis-radius-surface); }')
    expect(out).toContain('.h-control-sm { height: var(--minis-size-control-sm); }')
    expect(out).toContain('.h-control-md { height: var(--minis-size-control-md); }')
    expect(out).toContain('.h-control-lg { height: var(--minis-size-control-lg); }')
    expect(out).toContain(
      '.size-avatar-sm { width: var(--minis-size-avatar-sm); height: var(--minis-size-avatar-sm); }',
    )
    expect(out).toContain(
      '.size-avatar-md { width: var(--minis-size-avatar-md); height: var(--minis-size-avatar-md); }',
    )
    expect(out).toContain(
      '.size-avatar-lg { width: var(--minis-size-avatar-lg); height: var(--minis-size-avatar-lg); }',
    )
    expect(out).toContain('.size-icon-sm { width: var(--minis-size-icon-sm); height: var(--minis-size-icon-sm); }')
    expect(out).toContain('.size-icon-md { width: var(--minis-size-icon-md); height: var(--minis-size-icon-md); }')
    expect(out).toContain('.size-icon-lg { width: var(--minis-size-icon-lg); height: var(--minis-size-icon-lg); }')
  })

  it('leaves rounded-full on the Tailwind static value', async () => {
    const compiler = await compile(`${tokensCss}\n@tailwind utilities;`)
    const out = compiler.build(['rounded-full']).replace(/\s+/g, ' ')

    expect(out).toContain('.rounded-full { border-radius: calc(infinity * 1px); }')
    expect(out).not.toMatch(/\.rounded-full\s*\{[^}]*--minis-/)
  })
})

describe('tokens.css typography', () => {
  const rootBlock = block(/(?:^|\s):root \{([^}]*)\}/)
  const darkBlock = block(/\.dark, \[data-minis-theme='dark'\] \{([^}]*)\}/)
  const scopedBlock = block(
    /:root, \[data-minis-root\], \[data-minis-portal-root\], \.dark, \[data-minis-theme\] \{([^}]*)\}/,
  )
  const themeBlock = block(/@theme inline \{([^}]*)\}/)

  const remPattern = /^\d*\.?\d+rem$/

  it('declares ten font-size defaults on :root with approved rem values and only the ten roles', () => {
    for (const role of TYPE_ROLES) {
      const value = readDeclarationInBlock(rootBlock, `--minis-default-font-size-${role}`)
      expect(value).toBe(FONT_SIZE_VALUES[role])
      expect(value).toMatch(remPattern)
    }

    const fontSizeDefaultNames = [...tokensCss.matchAll(/--minis-default-font-size-([a-z0-9-]+):/g)].map((m) => m[1])
    expect(fontSizeDefaultNames.toSorted()).toEqual([...TYPE_ROLES].toSorted())
  })

  it('strictly decreases font size in role order', () => {
    function parseRem(role: TypeRole): number {
      const value = readDeclarationInBlock(rootBlock, `--minis-default-font-size-${role}`)
      return Number(value.slice(0, -3))
    }

    for (let i = 0; i < TYPE_ROLES.length - 1; i++) {
      expect(parseRem(TYPE_ROLES[i]!)).toBeGreaterThan(parseRem(TYPE_ROLES[i + 1]!))
    }
  })

  it('declares ten line-height defaults on :root with approved rem values, each at least its font size', () => {
    for (const role of TYPE_ROLES) {
      const value = readDeclarationInBlock(rootBlock, `--minis-default-line-height-${role}`)
      expect(value).toBe(LINE_HEIGHT_VALUES[role])
      expect(value).toMatch(remPattern)

      const fontSize = Number(readDeclarationInBlock(rootBlock, `--minis-default-font-size-${role}`).slice(0, -3))
      const lineHeight = Number(value.slice(0, -3))
      expect(lineHeight).toBeGreaterThanOrEqual(fontSize)
    }

    const lineHeightDefaultNames = [...tokensCss.matchAll(/--minis-default-line-height-([a-z0-9-]+):/g)].map(
      (m) => m[1],
    )
    expect(lineHeightDefaultNames.toSorted()).toEqual([...TYPE_ROLES].toSorted())
  })

  it('declares three font-weight step defaults on :root: 1 = 700, 2 = 600, 3 = 400', () => {
    const weightPattern = /^[1-9]00$/

    for (const step of WEIGHT_STEPS) {
      const value = readDeclarationInBlock(rootBlock, `--minis-default-font-weight-${step}`)
      expect(value).toBe(FONT_WEIGHT_VALUES[step])
      expect(value).toMatch(weightPattern)
    }

    const weightDefaultNames = [...tokensCss.matchAll(/--minis-default-font-weight-([a-z0-9-]+):/g)].map((m) => m[1])
    expect(weightDefaultNames.toSorted()).toEqual([...WEIGHT_STEPS].toSorted())

    expect(Number(readDeclarationInBlock(rootBlock, '--minis-default-font-weight-1'))).toBeGreaterThan(
      Number(readDeclarationInBlock(rootBlock, '--minis-default-font-weight-2')),
    )
    expect(Number(readDeclarationInBlock(rootBlock, '--minis-default-font-weight-2'))).toBeGreaterThan(
      Number(readDeclarationInBlock(rootBlock, '--minis-default-font-weight-3')),
    )
  })

  it('keeps typography defaults out of the dark block', () => {
    expect(darkBlock).not.toContain('--minis-default-font-size-')
    expect(darkBlock).not.toContain('--minis-default-line-height-')
    expect(darkBlock).not.toContain('--minis-default-font-weight-')
  })

  it('resolves each font size as override then default with no host tier inside the scoped block', () => {
    for (const role of TYPE_ROLES) {
      const value = readDeclarationInBlock(scopedBlock, `--minis-font-size-${role}`).replace(/\s+/g, '')
      expect(value).toBe(`var(--minis-override-font-size-${role},var(--minis-default-font-size-${role}))`)
      expect(value).not.toContain('--ub-')
    }
  })

  it('resolves each line height as override then default with no host tier inside the scoped block', () => {
    for (const role of TYPE_ROLES) {
      const value = readDeclarationInBlock(scopedBlock, `--minis-line-height-${role}`).replace(/\s+/g, '')
      expect(value).toBe(`var(--minis-override-line-height-${role},var(--minis-default-line-height-${role}))`)
      expect(value).not.toContain('--ub-')
    }
  })

  it('resolves each font-weight step as override then default with no host tier inside the scoped block', () => {
    for (const step of WEIGHT_STEPS) {
      const value = readDeclarationInBlock(scopedBlock, `--minis-font-weight-${step}`).replace(/\s+/g, '')
      expect(value).toBe(`var(--minis-override-font-weight-${step},var(--minis-default-font-weight-${step}))`)
      expect(value).not.toContain('--ub-')
    }
  })

  it('maps typography roles to named @theme inline keys without text-<role> color names', () => {
    for (const role of TYPE_ROLES) {
      const sizeKey = role === 'text' ? 'size-body' : `size-${role}`
      expect(themeBlock).toContain(`--text-${sizeKey}: var(--minis-font-size-${role});`)
      expect(themeBlock).toContain(`--leading-${role}: var(--minis-line-height-${role});`)
    }
    for (const step of WEIGHT_STEPS) {
      expect(themeBlock).toContain(`--font-weight-weight-${step}: var(--minis-font-weight-${step});`)
    }

    const themeNames = [...themeBlock.matchAll(/(?:^|[\s;{])(--[a-z0-9-]+):/g)].map((m) => m[1]!)
    expect(themeNames).not.toContain('--text-text')
    expect(themeNames).not.toContain('--text-body')
    for (const role of TYPE_ROLES) {
      expect(themeNames).not.toContain(`--text-${role}`)
    }
    for (const name of themeNames) {
      expect(name.startsWith('--tracking-')).toBe(false)
      if (name.startsWith('--text-')) expect(name.startsWith('--text-size-')).toBe(true)
      if (name.startsWith('--font-')) expect(name.startsWith('--font-weight-weight-')).toBe(true)
    }
  })

  it('compiles named typography utilities to the typography tokens', async () => {
    const compiler = await compile(`${tokensCss}\n@tailwind utilities;`)
    const candidates = [
      ['text-size-large-title', 'font-size: var(--minis-font-size-large-title);'],
      ['leading-large-title', 'line-height: var(--minis-line-height-large-title);'],
      ['text-size-body', 'font-size: var(--minis-font-size-text);'],
      ['leading-text', 'line-height: var(--minis-line-height-text);'],
      ['text-size-caption-2', 'font-size: var(--minis-font-size-caption-2);'],
      ['leading-caption-2', 'line-height: var(--minis-line-height-caption-2);'],
      ['font-weight-1', 'font-weight: var(--minis-font-weight-1);'],
      ['font-weight-2', 'font-weight: var(--minis-font-weight-2);'],
      ['font-weight-3', 'font-weight: var(--minis-font-weight-3);'],
    ] as const

    const out = compiler.build(candidates.map(([candidate]) => candidate)).replace(/\s+/g, ' ')

    for (const [, declaration] of candidates) {
      expect(out).toContain(declaration)
    }
  })
})

const PADDING_CONTROL_STEPS = ['sm', 'md', 'lg'] as const
const PADDING_CONTROL_VALUES: Record<(typeof PADDING_CONTROL_STEPS)[number], string> = {
  sm: '0.75rem',
  md: '1rem',
  lg: '1.25rem',
}
const GAP_CONTROL_VALUES: Record<(typeof PADDING_CONTROL_STEPS)[number], string> = {
  sm: '0.5rem',
  md: '0.5rem',
  lg: '0.75rem',
}
const BUTTON_RESOLVED_NAMES = [
  'padding-control-sm',
  'padding-control-md',
  'padding-control-lg',
  'gap-control-sm',
  'gap-control-md',
  'gap-control-lg',
  'hover-fill-mix',
  'hover-secondary-mix',
  'pressed-brightness',
  'opacity-disabled',
] as const

describe('tokens.css button', () => {
  const rootBlock = block(/(?:^|\s):root \{([^}]*)\}/)
  const darkBlock = block(/\.dark, \[data-minis-theme='dark'\] \{([^}]*)\}/)
  const scopedBlock = block(
    /:root, \[data-minis-root\], \[data-minis-portal-root\], \.dark, \[data-minis-theme\] \{([^}]*)\}/,
  )
  const themeBlock = block(/@theme inline \{([^}]*)\}/)

  it('declares padding-control defaults sm 0.75rem, md 1rem, lg 1.25rem', () => {
    for (const step of PADDING_CONTROL_STEPS) {
      expect(readDeclarationInBlock(rootBlock, `--minis-default-padding-control-${step}`)).toBe(
        PADDING_CONTROL_VALUES[step],
      )
    }
  })

  it('declares gap-control defaults sm 0.5rem, md 0.5rem, lg 0.75rem', () => {
    for (const step of PADDING_CONTROL_STEPS) {
      expect(readDeclarationInBlock(rootBlock, `--minis-default-gap-control-${step}`)).toBe(GAP_CONTROL_VALUES[step])
    }
  })

  it('declares hover-fill-mix 80% and hover-secondary-mix 5%', () => {
    expect(readDeclarationInBlock(rootBlock, '--minis-default-hover-fill-mix')).toBe('80%')
    expect(readDeclarationInBlock(rootBlock, '--minis-default-hover-secondary-mix')).toBe('5%')
  })

  it('declares pressed-brightness 0.92 on :root and 1.08 in the dark block', () => {
    expect(readDeclarationInBlock(rootBlock, '--minis-default-pressed-brightness')).toBe('0.92')
    expect(readDeclarationInBlock(darkBlock, '--minis-default-pressed-brightness')).toBe('1.08')
  })

  it('declares opacity-disabled 0.5 on :root and not in the dark block', () => {
    expect(readDeclarationInBlock(rootBlock, '--minis-default-opacity-disabled')).toBe('0.5')
    expect(darkBlock).not.toContain('--minis-default-opacity-disabled')
  })

  it('keeps padding, gap, hover-mix, and opacity-disabled defaults out of the dark block', () => {
    expect(darkBlock).not.toContain('--minis-default-padding-control-')
    expect(darkBlock).not.toContain('--minis-default-gap-control-')
    expect(darkBlock).not.toContain('--minis-default-hover-fill-mix')
    expect(darkBlock).not.toContain('--minis-default-hover-secondary-mix')
    expect(darkBlock).not.toContain('--minis-default-opacity-disabled')
  })

  it('resolves Button state tokens as override then default with no host tier', () => {
    for (const name of BUTTON_RESOLVED_NAMES) {
      const value = readDeclarationInBlock(scopedBlock, `--minis-${name}`).replace(/\s+/g, '')
      expect(value).toBe(`var(--minis-override-${name},var(--minis-default-${name}))`)
      expect(value).not.toContain('--ub-')
    }
  })

  it('maps control padding, gap, disabled opacity, and pressed brightness, and adds no hover-mix keys', () => {
    for (const step of PADDING_CONTROL_STEPS) {
      expect(themeBlock).toContain(`--spacing-padding-control-${step}: var(--minis-padding-control-${step});`)
      expect(themeBlock).toContain(`--spacing-gap-control-${step}: var(--minis-gap-control-${step});`)
    }
    expect(themeBlock).toContain('--opacity-disabled: var(--minis-opacity-disabled);')
    expect(themeBlock).toContain('--brightness-pressed: var(--minis-pressed-brightness);')

    const themeNames = [...themeBlock.matchAll(/(?:^|[\s;{])(--[a-z0-9-]+):/g)].map((m) => m[1]!)
    for (const name of themeNames) {
      expect(name.includes('hover')).toBe(false)
    }
  })

  it('compiles Button padding, gap, opacity, brightness, descendant svg size, and oklch hover-mix classes to those tokens', async () => {
    const compiler = await compile(`${tokensCss}\n@tailwind utilities;`)
    const candidates = [
      ['px-padding-control-sm', 'padding-inline: var(--minis-padding-control-sm);'],
      ['px-padding-control-md', 'padding-inline: var(--minis-padding-control-md);'],
      ['px-padding-control-lg', 'padding-inline: var(--minis-padding-control-lg);'],
      ['gap-gap-control-sm', 'gap: var(--minis-gap-control-sm);'],
      ['gap-gap-control-md', 'gap: var(--minis-gap-control-md);'],
      ['gap-gap-control-lg', 'gap: var(--minis-gap-control-lg);'],
      ['disabled:opacity-disabled', 'opacity: var(--minis-opacity-disabled);'],
      ['aria-disabled:opacity-disabled', 'opacity: var(--minis-opacity-disabled);'],
      ['active:brightness-pressed', '--tw-brightness: brightness(var(--minis-pressed-brightness));'],
      ['[&_svg]:size-icon-md', 'width: var(--minis-size-icon-md);'],
      [
        'hover:bg-[color-mix(in_oklch,var(--minis-primary)_var(--minis-hover-fill-mix),transparent)]',
        'color-mix(in oklch,var(--minis-primary) var(--minis-hover-fill-mix),transparent)',
      ],
      [
        'hover:bg-[color-mix(in_oklch,var(--minis-destructive)_var(--minis-hover-fill-mix),transparent)]',
        'color-mix(in oklch,var(--minis-destructive) var(--minis-hover-fill-mix),transparent)',
      ],
      [
        'hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))]',
        'color-mix(in oklch,var(--minis-secondary-background),var(--minis-foreground) var(--minis-hover-secondary-mix))',
      ],
    ] as const

    const out = compiler.build(candidates.map(([candidate]) => candidate)).replace(/\s+/g, ' ')

    for (const [, declaration] of candidates) {
      expect(out).toContain(declaration)
    }
    expect(out).toContain('height: var(--minis-size-icon-md);')
    expect(out).not.toContain('in oklab')
  })

  it('compiles the gradient variant and foreground override custom property utilities', async () => {
    const compiler = await compile(`${tokensCss}\n@tailwind utilities;`)
    const out = compiler
      .build([
        'bg-[linear-gradient(var(--minis-button-gradient-deg,135deg),var(--minis-button-gradient-from,var(--minis-primary)),var(--minis-button-gradient-to,var(--minis-accent)))]',
        'text-[color:var(--minis-button-foreground,var(--minis-primary-foreground))]',
        '[--minis-switch-travel:calc(var(--minis-size-control-md)_-_var(--minis-size-icon-md)_-_var(--minis-space-1)_-_2px)]',
      ])
      .replace(/\s+/g, ' ')

    expect(out).toContain(
      'linear-gradient(var(--minis-button-gradient-deg,135deg),var(--minis-button-gradient-from,var(--minis-primary)),var(--minis-button-gradient-to,var(--minis-accent)))',
    )
    expect(out).toContain('color: var(--minis-button-foreground,var(--minis-primary-foreground))')
    expect(out).toContain(
      '--minis-switch-travel: calc(var(--minis-size-control-md) - var(--minis-size-icon-md) - var(--minis-space-1) - 2px)',
    )
  })
})

const SPACE_STEPS = ['1', '2', '3', '4', '5', '6'] as const
const SPACE_VALUES: Record<(typeof SPACE_STEPS)[number], string> = {
  '1': '0.25rem',
  '2': '0.5rem',
  '3': '0.75rem',
  '4': '1rem',
  '5': '1.25rem',
  '6': '1.5rem',
}
const SHADOW_ROLES = ['elevated', 'overlay', 'bar'] as const
const SHADOW_LIGHT_VALUES: Record<(typeof SHADOW_ROLES)[number], string> = {
  elevated: '0 1px 2px rgb(0 0 0 / 0.04), 0 4px 16px rgb(0 0 0 / 0.06)',
  overlay: '0 8px 32px rgb(0 0 0 / 0.12), 0 2px 8px rgb(0 0 0 / 0.08)',
  bar: '0 0 0 1px rgb(0 0 0 / 0.03), 0 0 16px rgb(0 0 0 / 0.06)',
}
const SHADOW_DARK_VALUES: Record<(typeof SHADOW_ROLES)[number], string> = {
  elevated: '0 1px 2px rgb(0 0 0 / 0.3), 0 4px 16px rgb(0 0 0 / 0.3)',
  overlay: '0 8px 32px rgb(0 0 0 / 0.5), 0 2px 8px rgb(0 0 0 / 0.5)',
  bar: '0 0 0 1px rgb(255 255 255 / 0.04), 0 0 16px rgb(0 0 0 / 0.4)',
}

describe('tokens.css spacing and elevation', () => {
  const rootBlock = block(/(?:^|\s):root \{([^}]*)\}/)
  const darkBlock = block(/\.dark, \[data-minis-theme='dark'\] \{([^}]*)\}/)
  const scopedBlock = block(
    /:root, \[data-minis-root\], \[data-minis-portal-root\], \.dark, \[data-minis-theme\] \{([^}]*)\}/,
  )
  const themeBlock = block(/@theme inline \{([^}]*)\}/)

  it('declares the six space step defaults on :root with approved rem values', () => {
    for (const step of SPACE_STEPS) {
      expect(readDeclarationInBlock(rootBlock, `--minis-default-space-${step}`)).toBe(SPACE_VALUES[step])
    }

    const spaceDefaultNames = [...tokensCss.matchAll(/--minis-default-space-([a-z0-9-]+):/g)].map((m) => m[1])
    expect(spaceDefaultNames.toSorted()).toEqual([...SPACE_STEPS].toSorted())
  })

  it('strictly increases the space steps', () => {
    function parseRem(step: (typeof SPACE_STEPS)[number]): number {
      return Number(readDeclarationInBlock(rootBlock, `--minis-default-space-${step}`).slice(0, -3))
    }

    for (let i = 0; i < SPACE_STEPS.length - 1; i++) {
      expect(parseRem(SPACE_STEPS[i]!)).toBeLessThan(parseRem(SPACE_STEPS[i + 1]!))
    }
  })

  it('keeps the space defaults out of the dark block', () => {
    expect(darkBlock).not.toContain('--minis-default-space-')
  })

  it('declares the three light shadow role defaults on :root with approved values', () => {
    for (const role of SHADOW_ROLES) {
      expect(readDeclarationInBlock(rootBlock, `--minis-default-shadow-${role}`)).toBe(SHADOW_LIGHT_VALUES[role])
    }
  })

  it('declares the three dark shadow role defaults in the dark block with approved values', () => {
    for (const role of SHADOW_ROLES) {
      expect(readDeclarationInBlock(darkBlock, `--minis-default-shadow-${role}`)).toBe(SHADOW_DARK_VALUES[role])
    }

    const shadowDefaultNames = [...tokensCss.matchAll(/--minis-default-shadow-([a-z0-9-]+):/g)].map((m) => m[1])
    expect([...new Set(shadowDefaultNames)].toSorted()).toEqual([...SHADOW_ROLES].toSorted())
  })

  it('resolves each space step as override then default with no host tier inside the scoped block', () => {
    for (const step of SPACE_STEPS) {
      const value = readDeclarationInBlock(scopedBlock, `--minis-space-${step}`).replace(/\s+/g, '')
      expect(value).toBe(`var(--minis-override-space-${step},var(--minis-default-space-${step}))`)
      expect(value).not.toContain('--ub-')
    }
  })

  it('resolves each shadow role as override then default with no host tier inside the scoped block', () => {
    for (const role of SHADOW_ROLES) {
      const value = readDeclarationInBlock(scopedBlock, `--minis-shadow-${role}`).replace(/\s+/g, '')
      expect(value).toBe(`var(--minis-override-shadow-${role},var(--minis-default-shadow-${role}))`)
      expect(value).not.toContain('--ub-')
    }
  })

  it('maps layout spacing and elevation roles onto named @theme inline keys', () => {
    for (const step of SPACE_STEPS) {
      expect(themeBlock).toContain(`--spacing-space-${step}: var(--minis-space-${step});`)
    }
    for (const role of SHADOW_ROLES) {
      expect(themeBlock).toContain(`--shadow-${role}: var(--minis-shadow-${role});`)
    }

    const themeNames = [...themeBlock.matchAll(/(?:^|[\s;{])(--[a-z0-9-]+):/g)].map((m) => m[1]!)
    for (const name of themeNames) {
      expect(name.startsWith('--space-')).toBe(false)
    }
    expect(themeNames).not.toContain('--spacing-4')
  })

  it('compiles named spacing and shadow utilities and leaves py-4 on the Tailwind multiplier', async () => {
    const compiler = await compile(`${tailwindThemeCss}\n${tokensCss}\n@tailwind utilities;`)
    const out = compiler
      .build(['gap-space-1', 'gap-space-2', 'py-space-4', 'shadow-elevated', 'shadow-overlay', 'shadow-bar', 'py-4'])
      .replace(/\s+/g, ' ')

    expect(out).toContain('gap: var(--minis-space-1);')
    expect(out).toContain('gap: var(--minis-space-2);')
    expect(out).toContain('.py-space-4 { padding-block: var(--minis-space-4); }')
    expect(out).toContain('var(--minis-shadow-elevated)')
    expect(out).toContain('var(--minis-shadow-overlay)')
    expect(out).toContain('var(--minis-shadow-bar)')
    expect(out).toContain('.py-4 { padding-block: calc(var(--spacing) * 4); }')
  })
})

describe('tokens.css contrast', () => {
  const rootBlock = block(/(?:^|\s):root \{([^}]*)\}/)
  const darkBlock = block(/\.dark, \[data-minis-theme='dark'\] \{([^}]*)\}/)
  const scopedBlock = block(
    /:root, \[data-minis-root\], \[data-minis-portal-root\], \.dark, \[data-minis-theme\] \{([^}]*)\}/,
  )

  it('declares scheme-independent contrast defaults #ffffff and #09090b on :root', () => {
    expect(readDeclarationInBlock(rootBlock, '--minis-default-contrast-light')).toBe('#ffffff')
    expect(readDeclarationInBlock(rootBlock, '--minis-default-contrast-dark')).toBe('#09090b')
  })

  it('keeps the contrast defaults out of the dark block', () => {
    expect(darkBlock).not.toContain('--minis-default-contrast-')
  })

  it('resolves each contrast token as override then default with no host tier inside the scoped block', () => {
    for (const name of ['contrast-light', 'contrast-dark'] as const) {
      const value = readDeclarationInBlock(scopedBlock, `--minis-${name}`).replace(/\s+/g, '')
      expect(value).toBe(`var(--minis-override-${name},var(--minis-default-${name}))`)
      expect(value).not.toContain('--ub-')
    }
  })
})
