import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const stylesDir = dirname(fileURLToPath(import.meta.url))
const motionCss = readFileSync(resolve(stylesDir, 'motion.css'), 'utf8')
const accessibilityCss = readFileSync(resolve(stylesDir, 'accessibility.css'), 'utf8')
const transitionsCss = readFileSync(resolve(stylesDir, 'transitions.css'), 'utf8')

describe('motion.css', () => {
  it('gates overlay and accordion motion behind prefers-reduced-motion', () => {
    expect(motionCss).toContain('.minis-motion-backdrop')
    expect(motionCss).toContain('.minis-motion-dialog')
    expect(motionCss).toContain('.minis-motion-accordion')
    expect(motionCss).toContain('.minis-motion-skeleton')
    expect(motionCss).toContain("[data-slot='checkbox']:checked")
    expect(motionCss).toContain('min-height: 0')
    expect(motionCss).toContain('@media (prefers-reduced-motion: reduce)')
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

describe('control state motion', () => {
  it('scales the checkbox mark from 0% to 100% and transitions colors in 160ms', () => {
    const baseRule = motionCss.match(/\[data-slot='checkbox'\] \{([^}]*)\}/)
    expect(baseRule, 'Missing checkbox base rule').not.toBeNull()
    expect(baseRule![1]).toContain('background-size: 0% 0%')
    expect(baseRule![1]).toContain('160ms ease-out')

    const checkedRule = motionCss.match(/\[data-slot='checkbox'\]:checked \{([^}]*)\}/)
    expect(checkedRule, 'Missing checkbox checked rule').not.toBeNull()
    expect(checkedRule![1]).toContain('background-size: 100% 100%')
  })

  it('scales the radio dot from 0% to 100% and transitions colors in 180ms', () => {
    const baseRule = motionCss.match(/\[data-slot='radio'\] \{([^}]*)\}/)
    expect(baseRule, 'Missing radio base rule').not.toBeNull()
    expect(baseRule![1]).toContain('radial-gradient(circle, var(--minis-primary) 0 38%, transparent 40%)')
    expect(baseRule![1]).toContain('background-size: 0% 0%')
    expect(baseRule![1]).toContain('180ms ease-out')

    const checkedRule = motionCss.match(/\[data-slot='radio'\]:checked \{([^}]*)\}/)
    expect(checkedRule, 'Missing radio checked rule').not.toBeNull()
    expect(checkedRule![1]).toContain('background-size: 100% 100%')
  })

  it('translates the switch thumb with the prescribed easing while the track color keeps 150ms', () => {
    const thumbRule = motionCss.match(/\.minis-motion-switch-thumb \{([^}]*)\}/)
    expect(thumbRule, 'Missing switch thumb rule').not.toBeNull()
    expect(thumbRule![1]).toContain('transform: translateX(0)')
    expect(thumbRule![1]).toContain('transition: transform 180ms cubic-bezier(0.32, 0.72, 0, 1)')

    expect(motionCss).toContain("[data-slot='switch-control'][data-state='checked'] .minis-motion-switch-thumb {")
    expect(motionCss).toContain('transform: translateX(var(--minis-switch-travel, 0px))')
  })

  it('transitions selection indicators from the shared timing variables only after data-ready', () => {
    const rule = motionCss.match(/\.minis-motion-indicator\[data-ready='true'\] \{([^}]*)\}/)
    expect(rule, 'Missing selection indicator rule').not.toBeNull()
    expect(rule![1]).toContain('transition-property: transform, width, height')
    expect(rule![1]).toContain('transition-duration: var(--minis-indicator-duration, 0ms)')
    expect(rule![1]).toContain('transition-timing-function: var(--minis-indicator-easing, linear)')
  })

  it('crossfades and scales switch state icons in 180ms with an active-state rule', () => {
    const iconRule = motionCss.match(/\.minis-motion-switch-icon \{([^}]*)\}/)
    expect(iconRule, 'Missing switch icon rule').not.toBeNull()
    expect(iconRule![1]).toContain('opacity: 0')
    expect(iconRule![1]).toContain('transform: scale(0.75)')
    expect(iconRule![1]).toContain('opacity 180ms ease-out')
    expect(iconRule![1]).toContain('transform 180ms ease-out')

    const activeRule = motionCss.match(/\.minis-motion-switch-icon\[data-active='true'\] \{([^}]*)\}/)
    expect(activeRule, 'Missing active switch icon rule').not.toBeNull()
    expect(activeRule![1]).toContain('opacity: 1')
    expect(activeRule![1]).toContain('transform: scale(1)')
  })
})

describe('button effects', () => {
  it('defines the sheen, flow, and border animations with their kind defaults', () => {
    expect(motionCss).toContain('@keyframes minis-button-sheen')
    expect(motionCss).toContain('@keyframes minis-button-flow')
    expect(motionCss).toContain('@keyframes minis-button-border-beam')
    expect(motionCss).toContain('@property --minis-button-border-angle')
    expect(motionCss).toContain('var(--minis-button-effect-duration, 2000ms)')
    expect(motionCss).toContain('var(--minis-button-effect-duration, 3000ms)')
    expect(motionCss).toContain('var(--minis-button-effect-duration, 2500ms)')
  })

  it('clips effects to the control radius and decorates without layout shift', () => {
    const clipRule = motionCss.match(/\[data-slot='button'\]\[data-effect\] \{([^}]*)\}/)
    expect(clipRule, 'Missing effect clipping rule').not.toBeNull()
    expect(clipRule![1]).toContain('overflow: hidden')

    const sheenRule = motionCss.match(/\[data-slot='button'\]\[data-effect='sheen'\]::before \{([^}]*)\}/)
    expect(sheenRule, 'Missing sheen decoration rule').not.toBeNull()
    expect(sheenRule![1]).toContain('position: absolute')

    const borderRule = motionCss.match(/\[data-slot='button'\]\[data-effect='border'\]::before \{([^}]*)\}/)
    expect(borderRule, 'Missing border decoration rule').not.toBeNull()
    expect(borderRule![1]).toContain('border-radius: inherit')
    expect(borderRule![1]).toContain('mask-composite: exclude')
  })

  it('paints decorations between the root background and the content slots, out of hit testing', () => {
    // The isolated stacking context keeps z-index: -1 decorations above the
    // button background but below the label, before/after icons, and spinner,
    // so effects can never obscure or tint the content slots.
    const clipRule = motionCss.match(/\[data-slot='button'\]\[data-effect\] \{([^}]*)\}/)
    expect(clipRule![1]).toContain('isolation: isolate')

    for (const kind of ['sheen', 'border'] as const) {
      const rule = motionCss.match(
        new RegExp(`\\[data-slot='button'\\]\\[data-effect='${kind}'\\]::before \\{([^}]*)\\}`),
      )
      expect(rule, `Missing ${kind} decoration rule`).not.toBeNull()
      expect(rule![1]).toContain('z-index: -1')
      expect(rule![1]).toContain('pointer-events: none')
    }

    // Flow paints on the element's own background, which stays beneath content.
    const flowRule = motionCss.match(/\[data-slot='button'\]\[data-effect='flow'\] \{([^}]*)\}/)
    expect(flowRule![1]).toContain('background-image: linear-gradient(')
    expect(flowRule![1]).not.toContain('z-index')
    expect(flowRule![1]).not.toContain('::before')
  })

  it('runs flow over the token-backed gradient stops with the optional color mid stop', () => {
    const flowRule = motionCss.match(/\[data-slot='button'\]\[data-effect='flow'\] \{([^}]*)\}/)
    expect(flowRule, 'Missing flow rule').not.toBeNull()
    // Prettier wraps long var() lines, so match the whitespace-free contract.
    const compact = (flowRule![1] ?? '').replace(/\s+/g, '')
    expect(compact).toContain('var(--minis-button-gradient-from,var(--minis-primary))')
    expect(compact).toContain('var(--minis-button-gradient-to,var(--minis-accent))')
    expect(compact).toContain('var(--minis-button-effect-color')
    expect(compact).toContain('background-size:220%220%')
  })

  it('derives a visible highlight mid stop when the flow color is omitted', () => {
    // The default light theme resolves --minis-primary and --minis-accent to
    // the same color, so the mid stop must come from a derived mix to keep the
    // pan visible. The explicit --minis-button-effect-color keeps precedence as
    // the var() fallback head.
    const flowRule = motionCss.match(/\[data-slot='button'\]\[data-effect='flow'\] \{([^}]*)\}/)
    expect(flowRule, 'Missing flow rule').not.toBeNull()

    const compact = (flowRule![1] ?? '').replace(/\s+/g, '')
    expect(compact).toContain(
      'var(--minis-button-effect-color,color-mix(inoklch,var(--minis-button-gradient-to,var(--minis-accent)),var(--minis-primary-foreground)25%))',
    )

    // The mid stop sits between the from and to stops and the pan keyframes
    // still move the background position, so pixels change while it runs.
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

  it('restates the hover stops for a flowing button so they beat the unlayered flow fill', () => {
    // motion.css is unlayered, so the flow fill would always override the
    // layered Tailwind hover utility. The restated hover fill keeps the mid
    // stop and the enabled gate, reads the hover variables with their main
    // fallbacks, and applies only under the 'auto' mode that reads the stops.
    // Prettier wraps the long :not() chain, so match against whitespace-free CSS.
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

    // Like the Tailwind hover variant, only hover-capable devices swap stops.
    expect(compact).toContain(`@media(hover:hover){[data-slot='button'][data-effect='flow'][data-hover='auto']`)
    // Explicit modes keep the plain flow fill: no other data-hover value gets a rule.
    expect(compact.match(/\[data-effect='flow'\]\[data-hover='[a-z]+'\]/g)).toEqual([
      "[data-effect='flow'][data-hover='auto']",
    ])
  })

  it('gates the hover trigger behind hover and focus-visible on enabled buttons only', () => {
    expect(motionCss).toContain("[data-slot='button'][data-effect][data-effect-trigger='hover']")

    const hiddenDecoration = motionCss.match(
      /\[data-slot='button'\]\[data-effect\]\[data-effect-trigger='hover'\]::before \{([^}]*)\}/,
    )
    expect(hiddenDecoration, 'Missing hover-hidden decoration rule').not.toBeNull()
    expect(hiddenDecoration![1]).toContain('animation-play-state: paused')
    expect(hiddenDecoration![1]).toContain('opacity: 0')

    // Prettier wraps the long :not() chains, so match against whitespace-free CSS.
    const compact = motionCss.replace(/\s+/g, '')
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
  // Prettier wraps the long :not() chain, so selectors are matched whitespace-free.
  const compact = motionCss.replace(/\s+/g, '')
  const guard = ":not\\(:disabled\\):not\\(\\[data-loading\\]\\):not\\(\\[aria-disabled='true'\\]\\)"

  it('isolates and clips the glow root like the effect decorations', () => {
    const rootRule = motionCss.match(/\[data-slot='button'\]\[data-hover='glow'\] \{([^}]*)\}/)
    expect(rootRule, 'Missing glow root rule').not.toBeNull()
    expect(rootRule![1]).toContain('isolation: isolate')
    expect(rootRule![1]).toContain('overflow: hidden')
  })

  it('paints the glow on ::after beneath the content, above the fill, and out of hit testing', () => {
    const layerRule = motionCss.match(/\[data-slot='button'\]\[data-hover='glow'\]::after \{([^}]*)\}/)
    expect(layerRule, 'Missing glow layer rule').not.toBeNull()
    const layer = (layerRule![1] ?? '').replace(/\s+/g, '')
    expect(layer).toContain("content:''")
    expect(layer).toContain('position:absolute')
    expect(layer).toContain('inset:0')
    // The isolated stacking context puts z-index: -1 above the button fill and
    // below the label, before/after icons, and spinner.
    expect(layer).toContain('z-index:-1')
    expect(layer).toContain('pointer-events:none')
    expect(layer).toContain('--minis-button-glow-at:var(--minis-button-cursor-x,50%)var(--minis-button-cursor-y,50%)')
    const background = layer.slice(layer.indexOf('background:'), layer.indexOf('pointer-events:none'))
    // The default highlight is a translucent mix of the button's own foreground,
    // and --minis-button-glow-color from gradient.glow takes precedence.
    expect(background).toBe(
      'background:radial-gradient(circle7rematvar(--minis-button-glow-at),var(--minis-button-glow-color,color-mix(inoklch,transparent,currentColor20%)),transparent);',
    )
    // `transparent` must lead the mix: the build derives its fallback for
    // engines without color-mix from the first operand, and an opaque
    // currentColor blob there would hide same-colored labels.
    expect(background).not.toContain('color-mix(inoklch,currentColor')
    expect(layer).toContain('opacity:0')
    expect(layer).toContain('transition:opacityvar(--minis-button-glow-duration,334ms)ease-in-out;')
    expect(layer).toContain(
      'transition-delay:calc(var(--minis-button-glow-opacity,0)*var(--minis-button-glow-enter-delay,0ms)+(1-var(--minis-button-glow-opacity,0))*var(--minis-button-glow-exit-delay,0ms));',
    )

    // ::before stays with the sheen and border effects, so glow composes with them.
    for (const kind of ['sheen', 'border']) {
      expect(compact).toContain(`[data-slot='button'][data-effect='${kind}']::before{`)
      expect(compact).not.toContain(`[data-slot='button'][data-effect='${kind}']::after`)
    }
  })

  it('reveals the glow only on enabled buttons through the tracked opacity', () => {
    const reveal = compact.match(
      new RegExp(`\\[data-slot='button'\\]\\[data-hover='glow'\\]${guard}::after\\{([^}]*)\\}`),
    )
    expect(reveal, 'Missing glow reveal rule').not.toBeNull()
    // The reveal rule changes opacity and nothing else.
    expect(reveal![1]).toBe('opacity:var(--minis-button-glow-opacity,0);')
  })

  it('hides disabled, loading, and aria-disabled glow immediately', () => {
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
    // No route animation rule may live outside the narrow no-preference block.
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
    const reduceStart = motionCss.indexOf('@media (prefers-reduced-motion: reduce)')
    expect(reduceStart).toBeGreaterThan(-1)
    const reduceBlock = motionCss.slice(reduceStart)

    expect(reduceBlock).toContain("[data-slot='checkbox']")
    expect(reduceBlock).toContain("[data-slot='radio']")
    expect(reduceBlock).toContain('.minis-motion-switch-thumb')
    expect(reduceBlock).toContain('.minis-motion-switch-icon')
    expect(reduceBlock).toContain('.minis-motion-indicator')
    expect(reduceBlock).toContain("[data-slot='button'][data-effect]")

    expect(reduceBlock).toContain("[data-slot='button'][data-effect='flow'] {")
    expect(reduceBlock).toContain('background-size: auto')
    expect(reduceBlock).toContain("[data-slot='button'][data-effect='sheen']::before")
    expect(reduceBlock).toContain("[data-slot='button'][data-effect='border']::before")
    expect(reduceBlock).toContain('display: none')

    // The glow joins the transition kill and stops following the pointer: it
    // rests as a static centered highlight.
    const killed = reduceBlock.match(
      /\[data-slot='button'\]\[data-effect\]::before,\s*\[data-slot='button'\]\[data-hover='glow'\]::after \{([^}]*)\}/,
    )
    expect(killed, 'Glow is missing from the reduced-motion kill list').not.toBeNull()
    expect(killed![1]).toContain('transition: none !important')

    // Exactly two reduced-motion rules address the glow layer: the kill list
    // and the static center that replaces pointer tracking.
    const glowRules = [...reduceBlock.matchAll(/\[data-slot='button'\]\[data-hover='glow'\]::after \{([^}]*)\}/g)]
    expect(glowRules).toHaveLength(2)
    expect(glowRules[1]![1]).toContain('--minis-button-glow-at: 50% 50%')
  })

  it('restores native marks and disables decorative button effects in forced colors', () => {
    expect(accessibilityCss).toContain('@media (forced-colors: active)')
    expect(accessibilityCss).toContain("[data-slot='checkbox']")
    expect(accessibilityCss).toContain("[data-slot='checkbox']:checked")
    expect(accessibilityCss).toContain("[data-slot='radio']")
    expect(accessibilityCss).toContain("[data-slot='button'][data-effect]::before")
    expect(accessibilityCss).toContain("[data-slot='button'][data-effect='flow']")
    expect(accessibilityCss).toMatch(/forced-colors: active[\s\S]*display: none/)
    // Switch icons stay readable on the forced-colors thumb surface.
    const forcedSwitchThumb = accessibilityCss.match(/\[data-slot='switch-thumb'\] \{([^}]*)\}/)
    expect(forcedSwitchThumb![1]).toContain('background: Canvas')
    expect(forcedSwitchThumb![1]).toContain('border: 1px solid ButtonText')
    const forcedSwitchIcon = accessibilityCss.match(/\[data-slot='switch-icon'\] \{([^}]*)\}/)
    expect(forcedSwitchIcon![1]).toContain('color: CanvasText')

    // The glow is an authored highlight with no system equivalent.
    const glow = accessibilityCss.match(/\[data-slot='button'\]\[data-hover='glow'\]::after \{([^}]*)\}/)
    expect(glow, 'Missing forced-colors glow rule').not.toBeNull()
    expect(glow![1]).toContain('display: none')
  })
})
