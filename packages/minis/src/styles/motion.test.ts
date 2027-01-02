import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const stylesDir = dirname(fileURLToPath(import.meta.url))
const motionCss = readFileSync(resolve(stylesDir, 'motion.css'), 'utf8')
const timingCss = readFileSync(resolve(stylesDir, 'timing.css'), 'utf8')
const accessibilityCss = readFileSync(resolve(stylesDir, 'accessibility.css'), 'utf8')
const transitionsCss = readFileSync(resolve(stylesDir, 'transitions.css'), 'utf8')
const minisCss = readFileSync(resolve(stylesDir, 'minis.css'), 'utf8')
const publishedStylesDir = resolve(stylesDir, '../../dist/styles')

function mediaBlock(css: string, query: string): string | undefined {
  const start = css.indexOf(`@media (${query})`)
  if (start === -1) return undefined
  const open = css.indexOf('{', start)
  if (open === -1) return undefined
  let depth = 0
  for (let index = open; index < css.length; index += 1) {
    if (css[index] === '{') depth += 1
    if (css[index] === '}' && --depth === 0) return css.slice(open + 1, index)
  }
  return undefined
}

function selectorsWithDeclarations(css: string, declarations: readonly string[]): string[] {
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const [, selectorText, body] = match
    if (declarations.every((declaration) => body!.includes(declaration))) {
      return selectorText!
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .split(',')
        .map((selector) => selector.trim())
        .filter(Boolean)
    }
  }
  return []
}

describe('motion.css', () => {
  it('keeps CSS defaults in one block imported before transitions and component motion', () => {
    for (const property of [
      '--minis-backdrop-in-duration: 200ms',
      '--minis-dialog-out-duration: 160ms',
      '--minis-sheet-in-duration: 220ms',
      '--minis-float-out-duration: 120ms',
      '--minis-spinner-spin-duration: 1000ms',
      '--minis-route-slide-duration: 220ms',
      '--minis-indicator-duration: 0ms',
    ]) {
      expect(timingCss).toContain(property)
    }
    expect(minisCss.indexOf("@import './timing.css'")).toBeLessThan(minisCss.indexOf("@import './transitions.css'"))
    expect(minisCss.indexOf("@import './transitions.css'")).toBeLessThan(minisCss.indexOf("@import './motion.css'"))
  })

  it('gates overlay and accordion motion behind prefers-reduced-motion', () => {
    const reduced = mediaBlock(motionCss, 'prefers-reduced-motion: reduce')
    expect(reduced, 'Missing prefers-reduced-motion block').toBeDefined()
    const killed = selectorsWithDeclarations(reduced!, ['animation: none !important', 'transition: none !important'])
    expect(killed, 'Missing reduced-motion kill rule').not.toEqual([])
    for (const selector of [
      '.minis-motion-backdrop',
      '.minis-motion-dialog',
      '.minis-motion-sheet',
      '.minis-motion-float',
      '.minis-motion-snackbar',
      "[data-slot='snackbar']",
      "[data-slot='snackbar'] [data-slot='snackbar-body']",
      '.minis-motion-accordion',
      '.minis-motion-progress',
      '.minis-motion-skeleton',
    ]) {
      expect(killed, `${selector} must be inside the reduced-motion kill rule`).toContain(selector)
    }

    expect(motionCss).toContain("[data-slot='checkbox']:checked")
    expect(motionCss).toContain('min-height: 0')
  })

  it('draws Spinner states with caller-overridable shared durations and stops for reduced motion', () => {
    expect(timingCss).toContain('--minis-spinner-spin-duration: 1000ms')
    expect(timingCss).toContain('--minis-spinner-state-duration: 200ms')
    expect(motionCss).toContain('animation: minis-spinner-ring-in var(--minis-spinner-state-duration) ease-out both')
    expect(motionCss).toContain('animation: minis-spinner-spin var(--minis-spinner-spin-duration) linear infinite')
    expect(motionCss).toContain('animation: minis-spinner-ring-draw var(--minis-spinner-state-duration) ease-out both')
    expect(motionCss).toContain('stroke-dashoffset: 1')
    expect(motionCss).toContain('stroke-dashoffset: 0')

    const reduced = mediaBlock(motionCss, 'prefers-reduced-motion: reduce')
    expect(reduced, 'Missing prefers-reduced-motion block').toBeDefined()
    const killed = selectorsWithDeclarations(reduced!, ['animation: none !important', 'transition: none !important'])
    expect(killed).toContain('.minis-motion-spinner-ring')
    expect(killed).toContain('.minis-motion-spinner-loading-arc')
    expect(killed).toContain('.minis-motion-spinner-terminal-ring')
  })

  it('keeps the float and dialog keyframes scale-only so positioning transform survives', () => {
    expect(motionCss).not.toContain('translate(-50%')

    for (const name of ['minis-float-in', 'minis-float-out', 'minis-dialog-in', 'minis-dialog-out']) {
      const keyframes = motionCss.match(new RegExp(`@keyframes ${name} \\{([\\s\\S]*?)\\n\\}`))
      expect(keyframes, `Missing @keyframes ${name}`).not.toBeNull()
      expect(keyframes![1]).toContain('scale(0.98)')
      expect(keyframes![1]).toContain('scale(1)')
      expect(keyframes![1]).not.toContain('translate')
    }
  })
})

describe('published styles', () => {
  it('copies every local entry stylesheet in source order, including timing defaults', () => {
    const publishedEntry = readFileSync(resolve(publishedStylesDir, 'minis.css'), 'utf8')
    const imports = (css: string) =>
      [...css.matchAll(/^\s*@import\s+["'](\.\/[^"']+\.css)["'];?\s*$/gm)].map((match) => match[1]!)
    const sourceImports = imports(minisCss)
    const publishedImports = imports(publishedEntry)

    expect(publishedImports).toEqual(sourceImports)
    expect(publishedImports.indexOf('./tokens.css')).toBeLessThan(publishedImports.indexOf('./timing.css'))
    expect(publishedImports.indexOf('./timing.css')).toBeLessThan(publishedImports.indexOf('./transitions.css'))
    expect(publishedImports.indexOf('./transitions.css')).toBeLessThan(publishedImports.indexOf('./motion.css'))

    for (const path of sourceImports) {
      const file = path.slice(2)
      expect(readFileSync(resolve(publishedStylesDir, file), 'utf8')).toBe(
        readFileSync(resolve(stylesDir, file), 'utf8'),
      )
    }

    const publishedTiming = readFileSync(resolve(publishedStylesDir, 'timing.css'), 'utf8')
    expect(publishedTiming).toContain('--minis-snackbar-in-duration: 200ms')
    expect(publishedTiming).toContain('--minis-spinner-spin-duration: 1000ms')
  })
})

describe('snackbar motion', () => {
  it('animates the painted card with configurable enter and exit durations', () => {
    const open = motionCss.match(/\.minis-motion-snackbar\[data-state='open'\] \{([^}]*)\}/)
    expect(open, 'Missing snackbar open card rule').not.toBeNull()
    expect(open![1]).toContain('animation: minis-snackbar-in var(--minis-snackbar-in-duration) ease both')

    const closed = motionCss.match(/\.minis-motion-snackbar\[data-state='closed'\] \{([^}]*)\}/)
    expect(closed, 'Missing snackbar closed card rule').not.toBeNull()
    expect(closed![1]).toContain('animation: minis-snackbar-out var(--minis-snackbar-out-duration) ease both')

    const stack = motionCss.match(/\[data-slot='snackbar'\] \{([^}]*)\}/)
    expect(stack, 'Missing snackbar stack rule').not.toBeNull()
    expect(stack![1]).toContain('transform var(--minis-snackbar-restack-duration) ease')
    expect(stack![1]).toContain('height var(--minis-snackbar-restack-duration) ease')
    expect(stack![1]).toContain('opacity var(--minis-snackbar-restack-duration) ease')
    expect(stack![1]).not.toContain('border-radius')
    expect(stack![1]).not.toContain('background')
  })
})

describe('control state motion', () => {
  it('readies selection indicators for transitions and marks active switch icons', () => {
    const indicator = motionCss.match(/\.minis-motion-indicator\[data-ready='true'\] \{([^}]*)\}/)
    expect(indicator, 'Missing selection indicator rule').not.toBeNull()
    expect(indicator![1]).toContain('transition-property: transform, width, height')
    expect(indicator![1]).toContain('transition-duration: var(--minis-indicator-duration)')
    expect(indicator![1]).toContain('transition-timing-function: var(--minis-indicator-easing, linear)')

    const icon = motionCss.match(/\.minis-motion-switch-icon \{([^}]*)\}/)
    expect(icon, 'Missing switch icon rule').not.toBeNull()
    expect(icon![1]).toContain('opacity: 0')
    expect(icon![1]).toContain('transform: scale(0.75)')
    expect(icon![1]).toContain('opacity var(--minis-switch-duration) ease-out')
    expect(icon![1]).toContain('transform var(--minis-switch-duration) ease-out')

    const active = motionCss.match(/\.minis-motion-switch-icon\[data-active='true'\] \{([^}]*)\}/)
    expect(active, 'Missing active switch icon rule').not.toBeNull()
    expect(active![1]).toContain('opacity: 1')
    expect(active![1]).toContain('transform: scale(1)')
  })
})

describe('button effects', () => {
  it('clips decorative effects to the control radius and paints them beneath content out of hit testing', () => {
    const clipRule = motionCss.match(/\[data-slot='button'\]\[data-effect\] \{([^}]*)\}/)
    expect(clipRule, 'Missing effect clipping rule').not.toBeNull()
    expect(clipRule![1]).toContain('isolation: isolate')
    expect(clipRule![1]).toContain('overflow: hidden')

    for (const kind of ['sheen', 'border'] as const) {
      const rule = motionCss.match(
        new RegExp(`\\[data-slot='button'\\]\\[data-effect='${kind}'\\]::before \\{([^}]*)\\}`),
      )
      expect(rule, `Missing ${kind} decoration rule`).not.toBeNull()
      expect(rule![1]).toContain('position: absolute')
      expect(rule![1]).toContain('z-index: -1')
      expect(rule![1]).toContain('pointer-events: none')
    }

    const flowRule = motionCss.match(/\[data-slot='button'\]\[data-effect='flow'\] \{([^}]*)\}/)
    expect(flowRule, 'Missing flow rule').not.toBeNull()
    expect(flowRule![1]).toContain('background-image: linear-gradient(')
    expect(flowRule![1]).not.toContain('z-index')
    expect(flowRule![1]).not.toContain('::before')
  })

  it('runs flow over token-backed gradient stops with a derived highlight mid stop', () => {
    const flowRule = motionCss.match(/\[data-slot='button'\]\[data-effect='flow'\] \{([^}]*)\}/)
    expect(flowRule, 'Missing flow rule').not.toBeNull()
    const compact = (flowRule![1] ?? '').replace(/\s+/g, '')
    expect(compact).toContain('var(--minis-button-gradient-from,var(--minis-primary))')
    expect(compact).toContain('var(--minis-button-gradient-to,var(--minis-accent))')
    expect(compact).toContain('background-size:220%220%')
    expect(compact).toContain(
      'var(--minis-button-effect-color,color-mix(inoklch,var(--minis-button-gradient-to,var(--minis-accent)),var(--minis-primary-foreground)25%))',
    )
    expect(compact.indexOf('--minis-button-effect-color')).toBeGreaterThan(
      compact.indexOf('var(--minis-button-gradient-from'),
    )
    expect(compact.lastIndexOf('var(--minis-button-gradient-to')).toBeGreaterThan(
      compact.indexOf('--minis-button-effect-color'),
    )

    const flowKeyframes = motionCss.match(/@keyframes minis-button-flow \{([\s\S]*?)\n\}/)
    expect(flowKeyframes, 'Missing flow keyframes').not.toBeNull()
    expect(flowKeyframes![1]).toContain('background-position: 0% 50%')
    expect(flowKeyframes![1]).toContain('background-position: 100% 50%')
  })

  it('restates hover stops for a flowing button so they beat the unlayered flow fill', () => {
    const compact = motionCss.replace(/\s+/g, '')
    const guard = ":not\\(:disabled\\):not\\(\\[data-loading\\]\\):not\\(\\[aria-disabled='true'\\]\\)"
    const hoverRule = compact.match(
      new RegExp(`\\[data-effect='flow'\\]\\[data-hover='auto'\\]${guard}:hover\\{([^}]*)\\}`),
    )
    expect(hoverRule, 'Missing flow hover rule').not.toBeNull()
    const body = hoverRule![1] ?? ''
    expect(body).toContain('background-image:linear-gradient(')
    expect(body).toContain('var(--minis-button-gradient-hover-deg,var(--minis-button-gradient-deg,135deg))')
    expect(body).toContain(
      'var(--minis-button-gradient-hover-from,var(--minis-button-gradient-from,var(--minis-primary)))',
    )
    expect(body).toContain(
      'var(--minis-button-effect-color,color-mix(inoklch,var(--minis-button-gradient-hover-to,var(--minis-button-gradient-to,var(--minis-accent))),var(--minis-primary-foreground)25%))',
    )
    expect(body).toContain(
      'var(--minis-button-gradient-hover-to,var(--minis-button-gradient-to,var(--minis-accent))));',
    )

    expect(compact).toContain(`@media(hover:hover){[data-slot='button'][data-effect='flow'][data-hover='auto']`)
    expect(compact.match(/\[data-effect='flow'\]\[data-hover='[a-z]+'\]/g)).toEqual([
      "[data-effect='flow'][data-hover='auto']",
    ])
  })

  it('gates the hover trigger behind hover and focus-visible on enabled buttons only', () => {
    const compact = motionCss.replace(/\s+/g, '')
    const hiddenDecoration = motionCss.match(
      /\[data-slot='button'\]\[data-effect\]\[data-effect-trigger='hover'\]::before \{([^}]*)\}/,
    )
    expect(hiddenDecoration, 'Missing hover-hidden decoration rule').not.toBeNull()
    expect(hiddenDecoration![1]).toContain('animation-play-state: paused')
    expect(hiddenDecoration![1]).toContain('opacity: 0')

    const guard = ":not\\(:disabled\\):not\\(\\[data-loading\\]\\):not\\(\\[aria-disabled='true'\\]\\)"
    const guardText = ":not(:disabled):not([data-loading]):not([aria-disabled='true'])"
    expect(compact).toContain(
      `[data-slot='button'][data-effect][data-effect-trigger='hover']${guardText}:hover::before,`,
    )

    const runningDecoration = compact.match(
      new RegExp(
        `\\[data-slot='button'\\]\\[data-effect\\]\\[data-effect-trigger='hover'\\]${guard}:focus-visible::before\\{([^}]*)\\}`,
      ),
    )
    expect(runningDecoration, 'Missing hover-running decoration rule').not.toBeNull()
    expect(runningDecoration![1]).toContain('animation-play-state:running')
    expect(runningDecoration![1]).toContain('opacity:1')

    const runningRoot = compact.match(new RegExp(`\\[data-effect-trigger='hover'\\]${guard}:hover,`))
    expect(runningRoot, 'Missing hover-running root rule').not.toBeNull()
  })

  it('stops every effect for disabled, loading, and anchor-disabled buttons', () => {
    expect(motionCss).toContain("[data-slot='button'][data-effect]:disabled")
    expect(motionCss).toContain("[data-slot='button'][data-effect][data-loading]")
    expect(motionCss).toContain("[data-slot='button'][data-effect][aria-disabled='true']")

    const decorationRule = motionCss.match(
      /\[data-slot='button'\]\[data-effect\]\[aria-disabled='true'\]::before \{([^}]*)\}/,
    )
    expect(decorationRule, 'Missing disabled decoration rule').not.toBeNull()
    expect(decorationRule![1]).toContain('animation-play-state: paused')
    expect(decorationRule![1]).toContain('opacity: 0')
  })
})

describe('button cursor glow', () => {
  const compact = motionCss.replace(/\s+/g, '')
  const guard = ":not\\(:disabled\\):not\\(\\[data-loading\\]\\):not\\(\\[aria-disabled='true'\\]\\)"

  it('reveals the glow only on enabled buttons and hides it for disabled states', () => {
    const reveal = compact.match(
      new RegExp(`\\[data-slot='button'\\]\\[data-hover='glow'\\]${guard}::after\\{([^}]*)\\}`),
    )
    expect(reveal, 'Missing glow reveal rule').not.toBeNull()
    expect(reveal![1]).toBe('opacity:var(--minis-button-glow-opacity,0);')
    expect(compact).toContain(
      "[data-slot='button'][data-hover='glow']:disabled::after,[data-slot='button'][data-hover='glow'][data-loading]::after,[data-slot='button'][data-hover='glow'][aria-disabled='true']::after{opacity:0;transition:none;}",
    )
  })
})

describe('route transition CSS', () => {
  it('scopes route animation presets to narrow no-preference viewports and removes desktop motion', () => {
    const narrowStart = transitionsCss.indexOf(
      '@media (max-width: 47.999rem) and (prefers-reduced-motion: no-preference)',
    )
    expect(narrowStart).toBeGreaterThan(-1)
    const desktopStart = transitionsCss.indexOf('@media (min-width: 48rem)')
    expect(desktopStart).toBeGreaterThan(narrowStart)
    const narrowBlock = transitionsCss.slice(narrowStart, desktopStart)
    expect(narrowBlock).toContain('active-view-transition-type(minis-push)')
    expect(narrowBlock).toContain('active-view-transition-type(minis-pop)')
    expect(narrowBlock).toContain('active-view-transition-type(minis-tab)')
    expect(transitionsCss.slice(0, narrowStart)).not.toContain('active-view-transition-type')

    const reduceStart = transitionsCss.indexOf('@media (prefers-reduced-motion: reduce)')
    expect(reduceStart).toBeGreaterThan(desktopStart)
    const desktopBlock = transitionsCss.slice(desktopStart, reduceStart)
    expect(desktopBlock).toContain('html:active-view-transition::view-transition-group(*)')
    expect(desktopBlock).toContain('html:active-view-transition::view-transition-old(*)')
    expect(desktopBlock).toContain('html:active-view-transition::view-transition-new(*)')
    expect(desktopBlock).toContain('animation: none !important')

    const reduceBlock = transitionsCss.slice(reduceStart)
    expect(reduceBlock).toContain('animation: none !important')
    expect(reduceBlock).toContain('::view-transition-image-pair(*)')
  })
})

describe('motion accessibility', () => {
  it('disables the new control and button motion under prefers-reduced-motion', () => {
    const reduceBlock = mediaBlock(motionCss, 'prefers-reduced-motion: reduce')
    expect(reduceBlock, 'Missing prefers-reduced-motion block').toBeDefined()
    const killed = selectorsWithDeclarations(reduceBlock!, [
      'animation: none !important',
      'transition: none !important',
    ])
    for (const selector of [
      "[data-slot='checkbox']",
      "[data-slot='radio']",
      '.minis-motion-switch-thumb',
      '.minis-motion-switch-icon',
      '.minis-motion-indicator',
      "[data-slot='button'][data-effect]",
      "[data-slot='button'][data-effect]::before",
      "[data-slot='button'][data-hover='glow']::after",
    ]) {
      expect(killed, `${selector} must be inside the reduced-motion kill rule`).toContain(selector)
    }

    expect(reduceBlock).toContain("[data-slot='button'][data-effect='flow'] {")
    expect(reduceBlock).toContain('background-size: auto')
    expect(reduceBlock).toContain("[data-slot='button'][data-effect='sheen']::before")
    expect(reduceBlock).toContain("[data-slot='button'][data-effect='border']::before")
    expect(reduceBlock).toContain('display: none')

    const glowRules = [...reduceBlock!.matchAll(/\[data-slot='button'\]\[data-hover='glow'\]::after \{([^}]*)\}/g)]
    expect(glowRules).toHaveLength(2)
    expect(glowRules[1]![1]).toContain('--minis-button-glow-at: 50% 50%')
  })

  it('loads accessibility styles and keeps native marks, switch focus, and button effects safe in forced colors', () => {
    expect(minisCss).toContain('./accessibility.css')
    expect(accessibilityCss).toContain('@media (forced-colors: active)')
    expect(accessibilityCss).toMatch(/checkbox[\s\S]*radio[\s\S]*appearance: auto/)
    expect(accessibilityCss).toMatch(/switch'\]:focus-visible[\s\S]*outline: 2px solid Highlight/)
    expect(accessibilityCss).toContain("[data-slot='checkbox']")
    expect(accessibilityCss).toContain("[data-slot='checkbox']:checked")
    expect(accessibilityCss).toContain("[data-slot='radio']")
    expect(accessibilityCss).toContain("[data-slot='button'][data-effect]::before")
    expect(accessibilityCss).toContain("[data-slot='button'][data-effect='flow']")
    expect(accessibilityCss).toMatch(/forced-colors: active[\s\S]*display: none/)

    const forcedSwitchThumb = accessibilityCss.match(/\[data-slot='switch-thumb'\] \{([^}]*)\}/)
    expect(forcedSwitchThumb![1]).toContain('background: Canvas')
    expect(forcedSwitchThumb![1]).toContain('border: 1px solid ButtonText')
    const forcedSwitchIcon = accessibilityCss.match(/\[data-slot='switch-icon'\] \{([^}]*)\}/)
    expect(forcedSwitchIcon![1]).toContain('color: CanvasText')

    const glow = accessibilityCss.match(/\[data-slot='button'\]\[data-hover='glow'\]::after \{([^}]*)\}/)
    expect(glow, 'Missing forced-colors glow rule').not.toBeNull()
    expect(glow![1]).toContain('display: none')
  })
})
