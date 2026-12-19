import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { compile } from 'tailwindcss'
import { describe, expect, it } from 'vitest'

const tokensCss = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), 'tokens.css'), 'utf8')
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

  it('keeps accent-foreground, destructive-foreground, and ring outside --ub-theme-*', () => {
    const accentFg = readDeclaration('--minis-accent-foreground')
    expect(accentFg).toContain('--minis-override-accent-foreground')
    expect(accentFg).toContain('--minis-default-accent-foreground')
    expect(accentFg).not.toContain('--ub-theme-')

    const destructiveFg = readDeclaration('--minis-destructive-foreground')
    expect(destructiveFg).toContain('--minis-override-destructive-foreground')
    expect(destructiveFg).toContain('--minis-default-destructive-foreground')
    expect(destructiveFg).not.toContain('--ub-theme-')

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
    const expectedSpacing = ['safe-top', 'safe-right', 'safe-bottom', 'safe-left', ...SIZE_NAMES]
    expect(spacingNames.toSorted()).toEqual([...expectedSpacing].toSorted())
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
