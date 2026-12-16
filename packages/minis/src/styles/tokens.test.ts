import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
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
