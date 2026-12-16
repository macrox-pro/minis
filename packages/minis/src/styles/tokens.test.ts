import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const tokensCss = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), 'tokens.css'), 'utf8')

describe('tokens.css contract', () => {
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
