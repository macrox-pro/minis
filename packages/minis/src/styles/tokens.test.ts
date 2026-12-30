import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { compile } from 'tailwindcss'
import { describe, expect, it } from 'vitest'

// Closed role sets guarded below are approved public contracts: catalog Radius, Size,
// Spacing, Elevation and Typography decisions, docs/sizing.md tables, and ADR 0008.
const stylesDir = dirname(fileURLToPath(import.meta.url))
const tokensCss = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8')
const tailwindThemeCss = readFileSync(resolve(stylesDir, '../../../../node_modules/tailwindcss/theme.css'), 'utf8')
const normalizedCss = tokensCss.replace(/\s+/g, ' ')

function readDeclaration(property: string): string {
  const escaped = property.replaceAll('-', '\\-')
  const match = normalizedCss.match(new RegExp(`${escaped}:\\s*([^;]+);`))
  expect(match, `Missing declaration for ${property}`).not.toBeNull()
  return match![1]!.trim()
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

function compactDeclaration(blockText: string, property: string): string {
  return readDeclarationInBlock(blockText, property).replace(/\s+/g, '')
}

const rootBlock = block(/(?:^|\s):root \{([^}]*)\}/)
const darkBlock = block(/\.dark, \[data-minis-theme='dark'\] \{([^}]*)\}/)
const scopedBlock = block(
  /:root, \[data-minis-root\], \[data-minis-portal-root\], \.dark, \[data-minis-theme\] \{([^}]*)\}/,
)
const themeBlock = block(/@theme inline \{([^}]*)\}/)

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
const FONT_SIZE_VALUES: Record<(typeof TYPE_ROLES)[number], string> = {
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
const LINE_HEIGHT_VALUES: Record<(typeof TYPE_ROLES)[number], string> = {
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

describe('tokens.css contract', () => {
  it('maps the 15 host color tokens through override, host, and default tiers and keeps non-host tokens outside --ub-theme-*', () => {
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
      expect(readDeclaration(token).replace(/\s+/g, '')).toBe(`var(${overrideVar},var(${hostVar},var(${defaultVar})))`)
    }

    const localTokens: ReadonlyArray<[string, string, string]> = [
      ['--minis-accent-foreground', '--minis-override-accent-foreground', '--minis-default-accent-foreground'],
      [
        '--minis-destructive-foreground',
        '--minis-override-destructive-foreground',
        '--minis-default-destructive-foreground',
      ],
      ['--minis-success', '--minis-override-success', '--minis-default-success'],
      ['--minis-success-foreground', '--minis-override-success-foreground', '--minis-default-success-foreground'],
    ]
    for (const [token, overrideVar, defaultVar] of localTokens) {
      const value = readDeclaration(token).replace(/\s+/g, '')
      expect(value).toBe(`var(${overrideVar},var(${defaultVar}))`)
      expect(value).not.toContain('--ub-theme-')
    }
    expect(readDeclaration('--minis-ring')).toBe('var(--minis-override-ring, var(--minis-accent))')
  })

  it('aliases each --minis-safe-* to --ub-safe-* then env(safe-area-inset-*, 0px)', () => {
    for (const edge of ['top', 'right', 'bottom', 'left'] as const) {
      expect(tokensCss).toContain(`--minis-safe-${edge}: var(--ub-safe-${edge}, env(safe-area-inset-${edge}, 0px));`)
    }
  })

  it('keeps light and dark color-scheme with the approved default backgrounds', () => {
    expect(tokensCss).toMatch(/:root\s*\{[^}]*color-scheme:\s*light;/s)
    expect(tokensCss).toMatch(/:root\s*\{[^}]*--minis-default-background:\s*#ffffff;/s)
    expect(tokensCss).toMatch(/\[data-minis-theme='dark'\]\s*\{[^}]*color-scheme:\s*dark;/s)
    expect(tokensCss).toMatch(/\[data-minis-theme='dark'\]\s*\{[^}]*--minis-default-background:\s*#09090b;/s)
  })

  it('maps @theme inline color utilities and safe spacings to --minis-* tokens', () => {
    const utilities: ReadonlyArray<[string, string]> = [
      ['background', 'background'],
      ['secondary', 'secondary-background'],
      ['surface', 'surface'],
      ['header', 'header-background'],
      ['bottom-bar', 'bottom-bar'],
      ['foreground', 'foreground'],
      ['muted-foreground', 'muted-foreground'],
      ['subtitle', 'subtitle'],
      ['section-header', 'section-header'],
      ['primary', 'primary'],
      ['primary-foreground', 'primary-foreground'],
      ['accent', 'accent'],
      ['accent-foreground', 'accent-foreground'],
      ['link', 'link'],
      ['destructive', 'destructive'],
      ['destructive-foreground', 'destructive-foreground'],
      ['success', 'success'],
      ['success-foreground', 'success-foreground'],
      ['border', 'border'],
      ['ring', 'ring'],
    ]
    for (const [utility, token] of utilities) {
      expect(tokensCss).toContain(`--color-${utility}: var(--minis-${token});`)
    }
    for (const edge of ['top', 'right', 'bottom', 'left'] as const) {
      expect(tokensCss).toContain(`--spacing-safe-${edge}: var(--minis-safe-${edge});`)
    }
  })

  it('keeps scheme-independent defaults out of the dark block', () => {
    const schemeIndependentPrefixes = [
      '--minis-default-radius-',
      '--minis-default-size-',
      '--minis-default-font-size-',
      '--minis-default-line-height-',
      '--minis-default-font-weight-',
      '--minis-default-padding-control-',
      '--minis-default-gap-control-',
      '--minis-default-hover-fill-mix',
      '--minis-default-hover-secondary-mix',
      '--minis-default-opacity-disabled',
      '--minis-default-space-',
      '--minis-default-contrast-',
    ]
    for (const prefix of schemeIndependentPrefixes) {
      expect(darkBlock).not.toContain(prefix)
    }
  })
})

describe('tokens.css radius and size', () => {
  it('declares approved radius and size defaults and resolves them as override then default with no host tier', () => {
    for (const role of ROLES) {
      expect(readDeclarationInBlock(rootBlock, `--minis-default-radius-${role}`)).toBe(RADIUS_VALUES[role])
      const resolved = compactDeclaration(scopedBlock, `--minis-radius-${role}`)
      expect(resolved).toBe(`var(--minis-override-radius-${role},var(--minis-default-radius-${role}))`)
      expect(resolved).not.toContain('--ub-')
    }
    const radiusDefaultNames = [...tokensCss.matchAll(/--minis-default-radius-([a-z0-9-]+):/g)].map((m) => m[1])
    expect(radiusDefaultNames.toSorted()).toEqual([...ROLES].toSorted())

    for (const name of SIZE_NAMES) {
      expect(readDeclarationInBlock(rootBlock, `--minis-default-size-${name}`)).toBe(SIZE_VALUES[name])
      const resolved = compactDeclaration(scopedBlock, `--minis-size-${name}`)
      expect(resolved).toBe(`var(--minis-override-size-${name},var(--minis-default-size-${name}))`)
      expect(resolved).not.toContain('--ub-')
    }
    const sizeDefaultNames = [...tokensCss.matchAll(/--minis-default-size-([a-z0-9-]+):/g)].map((m) => m[1])
    expect(sizeDefaultNames.toSorted()).toEqual([...SIZE_NAMES].toSorted())
  })

  it('maps radius and size keys into @theme inline', () => {
    expect(themeBlock).toContain('--radius-control: var(--minis-radius-control);')
    expect(themeBlock).toContain('--radius-surface: var(--minis-radius-surface);')
    for (const name of SIZE_NAMES) {
      const [family, step] = name.split('-') as [string, string]
      expect(themeBlock).toContain(`--spacing-${family}-${step}: var(--minis-size-${name});`)
    }
  })

  it('compiles rounded, height, and size utilities and leaves rounded-full on the Tailwind static value', async () => {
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
        'rounded-full',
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
    expect(out).toContain('.rounded-full { border-radius: calc(infinity * 1px); }')
    expect(out).not.toMatch(/\.rounded-full\s*\{[^}]*--minis-/)
  })
})

describe('tokens.css typography', () => {
  it('declares approved typography defaults and resolves them as override then default with no host tier', () => {
    for (const role of TYPE_ROLES) {
      const fontSize = readDeclarationInBlock(rootBlock, `--minis-default-font-size-${role}`)
      expect(fontSize).toBe(FONT_SIZE_VALUES[role])
      const lineHeight = readDeclarationInBlock(rootBlock, `--minis-default-line-height-${role}`)
      expect(lineHeight).toBe(LINE_HEIGHT_VALUES[role])

      const resolvedSize = compactDeclaration(scopedBlock, `--minis-font-size-${role}`)
      expect(resolvedSize).toBe(`var(--minis-override-font-size-${role},var(--minis-default-font-size-${role}))`)
      expect(resolvedSize).not.toContain('--ub-')
      const resolvedLineHeight = compactDeclaration(scopedBlock, `--minis-line-height-${role}`)
      expect(resolvedLineHeight).toBe(
        `var(--minis-override-line-height-${role},var(--minis-default-line-height-${role}))`,
      )
      expect(resolvedLineHeight).not.toContain('--ub-')
    }
    const fontSizeDefaultNames = [...tokensCss.matchAll(/--minis-default-font-size-([a-z0-9-]+):/g)].map((m) => m[1])
    expect(fontSizeDefaultNames.toSorted()).toEqual([...TYPE_ROLES].toSorted())
    const lineHeightDefaultNames = [...tokensCss.matchAll(/--minis-default-line-height-([a-z0-9-]+):/g)].map(
      (m) => m[1],
    )
    expect(lineHeightDefaultNames.toSorted()).toEqual([...TYPE_ROLES].toSorted())

    for (const step of WEIGHT_STEPS) {
      expect(readDeclarationInBlock(rootBlock, `--minis-default-font-weight-${step}`)).toBe(FONT_WEIGHT_VALUES[step])
      const resolved = compactDeclaration(scopedBlock, `--minis-font-weight-${step}`)
      expect(resolved).toBe(`var(--minis-override-font-weight-${step},var(--minis-default-font-weight-${step}))`)
      expect(resolved).not.toContain('--ub-')
    }
    const weightDefaultNames = [...tokensCss.matchAll(/--minis-default-font-weight-([a-z0-9-]+):/g)].map((m) => m[1])
    expect(weightDefaultNames.toSorted()).toEqual([...WEIGHT_STEPS].toSorted())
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

describe('tokens.css button', () => {
  it('declares approved control defaults and resolves Button tokens as override then default with no host tier', () => {
    for (const step of PADDING_CONTROL_STEPS) {
      expect(readDeclarationInBlock(rootBlock, `--minis-default-padding-control-${step}`)).toBe(
        PADDING_CONTROL_VALUES[step],
      )
      expect(readDeclarationInBlock(rootBlock, `--minis-default-gap-control-${step}`)).toBe(GAP_CONTROL_VALUES[step])
    }
    expect(readDeclarationInBlock(rootBlock, '--minis-default-hover-fill-mix')).toBe('80%')
    expect(readDeclarationInBlock(rootBlock, '--minis-default-hover-secondary-mix')).toBe('5%')
    expect(readDeclarationInBlock(rootBlock, '--minis-default-pressed-brightness')).toBe('0.92')
    expect(readDeclarationInBlock(darkBlock, '--minis-default-pressed-brightness')).toBe('1.08')
    expect(readDeclarationInBlock(rootBlock, '--minis-default-opacity-disabled')).toBe('0.5')

    for (const name of BUTTON_RESOLVED_NAMES) {
      const value = compactDeclaration(scopedBlock, `--minis-${name}`)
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

  it('compiles Button padding, gap, opacity, brightness, descendant svg size, and oklch hover-mix classes', async () => {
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

describe('tokens.css spacing and elevation', () => {
  it('declares approved spacing and light/dark elevation defaults and resolves them as override then default with no host tier', () => {
    for (const step of SPACE_STEPS) {
      expect(readDeclarationInBlock(rootBlock, `--minis-default-space-${step}`)).toBe(SPACE_VALUES[step])
      const resolved = compactDeclaration(scopedBlock, `--minis-space-${step}`)
      expect(resolved).toBe(`var(--minis-override-space-${step},var(--minis-default-space-${step}))`)
      expect(resolved).not.toContain('--ub-')
    }
    const spaceDefaultNames = [...tokensCss.matchAll(/--minis-default-space-([a-z0-9-]+):/g)].map((m) => m[1])
    expect(spaceDefaultNames.toSorted()).toEqual([...SPACE_STEPS].toSorted())

    for (const role of SHADOW_ROLES) {
      expect(readDeclarationInBlock(rootBlock, `--minis-default-shadow-${role}`)).toBe(SHADOW_LIGHT_VALUES[role])
      expect(readDeclarationInBlock(darkBlock, `--minis-default-shadow-${role}`)).toBe(SHADOW_DARK_VALUES[role])
      const resolved = compactDeclaration(scopedBlock, `--minis-shadow-${role}`)
      expect(resolved).toBe(`var(--minis-override-shadow-${role},var(--minis-default-shadow-${role}))`)
      expect(resolved).not.toContain('--ub-')
    }
    const shadowDefaultNames = [...tokensCss.matchAll(/--minis-default-shadow-([a-z0-9-]+):/g)].map((m) => m[1])
    expect([...new Set(shadowDefaultNames)].toSorted()).toEqual([...SHADOW_ROLES].toSorted())
  })

  it('maps layout spacing and elevation roles onto named @theme inline keys', () => {
    for (const step of SPACE_STEPS) {
      expect(themeBlock).toContain(`--spacing-space-${step}: var(--minis-space-${step});`)
    }
    for (const role of SHADOW_ROLES) {
      expect(themeBlock).toContain(`--shadow-${role}: var(--minis-shadow-${role});`)
    }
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
  it('declares scheme-independent contrast tokens and resolves them as override then default with no host tier', () => {
    expect(readDeclarationInBlock(rootBlock, '--minis-default-contrast-light')).toBe('#ffffff')
    expect(readDeclarationInBlock(rootBlock, '--minis-default-contrast-dark')).toBe('#09090b')
    for (const name of ['contrast-light', 'contrast-dark'] as const) {
      const value = compactDeclaration(scopedBlock, `--minis-${name}`)
      expect(value).toBe(`var(--minis-override-${name},var(--minis-default-${name}))`)
      expect(value).not.toContain('--ub-')
    }
  })
})
