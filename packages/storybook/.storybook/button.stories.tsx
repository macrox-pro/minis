import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconArrowRight, IconBolt, IconCheck, IconDownload, IconPlus, IconSparkles } from '@tabler/icons-react'
import type { MouseEvent } from 'react'

import { Button } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const meta: Meta<typeof Button> = {
  parameters: {
    docs: {
      description: {
        component:
          'Button is the Actions group control with six variants and three sizes. `outline` is a transparent bordered fill, `gradient` paints a semantic-token gradient with optional custom stops, hover stops, and a glow color, `hover` selects auto, brighten, darken, glow, or none feedback, `loading` swaps the label for a spinner, and `Component="a"` with `href` renders a link. Enabled controls use a pointer cursor; disabled and aria-disabled controls use a not-allowed cursor with no hover or active change. CSS-only `effect` adds a decorative sheen, gradient flow, or border highlight without layout shift; decorative layers paint behind the label, before/after icons, and spinner.',
      },
    },
  },
  title: 'Actions/Button',
  component: Button,
  args: { children: 'Button' },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'outline', 'ghost', 'destructive', 'gradient'],
    },
    size: sizeControl,
    Component: { control: 'select', options: ['button', 'a'] },
    hover: {
      control: 'inline-radio',
      options: ['auto', 'brighten', 'darken', 'glow', 'none'],
    },
    gradient: { control: 'object' },
    foreground: { control: 'text' },
    autoContrast: { control: 'boolean' },
    effect: { control: 'object' },
  },
}

export default meta

type Story = StoryObj<typeof Button>

const variants = ['primary', 'secondary', 'outline', 'ghost', 'destructive', 'gradient'] as const
const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

// Anchor examples keep a real `href="#button"` while preventing the demo click
// from changing the Storybook URL hash. Button's own click gating still runs
// first, so disabled and aria-disabled anchors keep blocking activation.
const preventLinkNavigation = (event: MouseEvent<HTMLElement>) => {
  event.preventDefault()
}

// Story-only fixtures: popular two-stop presets from the WebGradients featured collection.
const popularGradients = [
  { name: 'Warm Flame', from: '#ff9a9e', to: '#fad0c4', deg: 45 },
  { name: 'Night Fade', from: '#a18cd1', to: '#fbc2eb', deg: 0 },
  { name: 'Juicy Peach', from: '#ffecd2', to: '#fcb69f', deg: 90 },
  { name: 'Sunny Morning', from: '#f6d365', to: '#fda085', deg: 120 },
  { name: 'Malibu Beach', from: '#4facfe', to: '#00f2fe', deg: 90 },
  { name: 'True Sunset', from: '#fa709a', to: '#fee140', deg: 90 },
  { name: 'Plum Plate', from: '#667eea', to: '#764ba2', deg: 135 },
  { name: 'Deep Blue', from: '#6a11cb', to: '#2575fc', deg: 90 },
] as const

export const Default: Story = {
  parameters: desc(
    'The primary button at the default md size. Use the Controls panel to switch the variant, the size, the gradient, the foreground, and the effect.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      {sizeControl.options.map((size) => (
        <Button key={size} size={size}>
          {capitalize(size)}
        </Button>
      ))}
    </div>
  ),
  parameters: desc(
    'Three sizes: `sm`, `md` (default), and `lg`. Height, padding, gap, and the label type role follow the size step.',
  ),
}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      {variants.map((variant) => (
        <Button key={variant} variant={variant}>
          {capitalize(variant)}
        </Button>
      ))}
    </div>
  ),
  parameters: desc(
    'All six variants: `primary` for the main action, `secondary` and `outline` for paired actions, `ghost` for toolbar and inline actions, `destructive` for irreversible actions, and `gradient` for a highlighted fill. `outline` keeps a transparent fill with the border.',
  ),
}

export const Gradient: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      <Button variant="gradient">Default gradient</Button>
      <Button variant="gradient" gradient={{ from: '#7c3aed', to: '#ec4899', deg: 90 }}>
        Custom stops
      </Button>
      <Button variant="gradient" gradient={{ deg: 180 }}>
        Custom angle
      </Button>
    </div>
  ),
  parameters: desc(
    '`variant="gradient"` paints a linear gradient from `var(--minis-primary)` to `var(--minis-accent)` at `135deg` by default; in the default light theme both tokens resolve to `#2563eb`, so the default fill is flat and explicit `gradient` stops show the multi-color fill. `gradient` overrides `from`, `to`, and `deg` individually, `gradient.hover` controls hover stops, and `gradient.glow` colors the `hover="glow"` highlight; the stop fields are ignored on every other variant, while `gradient.glow` applies to every variant when `hover="glow"`.',
  ),
}

export const Contrast: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      <Button variant="gradient" autoContrast>
        Auto contrast
      </Button>
      <Button variant="gradient" autoContrast gradient={{ from: '#facc15', to: '#fde68a' }}>
        Light stops
      </Button>
      <Button variant="gradient" autoContrast gradient={{ from: '#2563eb', to: '#1d4ed8' }}>
        Dark stops
      </Button>
      <Button variant="gradient" autoContrast foreground="#111827" gradient={{ from: '#2563eb', to: '#1d4ed8' }}>
        Explicit foreground
      </Button>
    </div>
  ),
  parameters: desc(
    '`autoContrast` resolves both gradient stops, including `var()` and token defaults, and picks `--minis-contrast-light` (`#ffffff`) or `--minis-contrast-dark` (`#09090b`) by the higher worst-case WCAG contrast ratio across both stops; it re-resolves when the theme or accent token scope changes. If either stop cannot be resolved, is translucent (alpha below 1), or uses unsupported syntax, `autoContrast` falls back to the default `text-primary-foreground` (`--minis-primary-foreground` on gradient). A mixed light/dark gradient gets the more readable side and is not guaranteed accessible for arbitrary stops. `foreground` overrides `autoContrast` and the variant default, so the explicit dark foreground wins on dark stops.',
  ),
}

export const ContrastStops: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      <Button variant="gradient" autoContrast gradient={{ from: '#aaa', to: '#aaa' }}>
        Mid-tone #aaa
      </Button>
      <Button variant="gradient" autoContrast gradient={{ from: 'oklch(0.92 0.12 95)', to: 'oklch(0.88 0.15 100)' }}>
        Light OKLCH
      </Button>
      <Button variant="gradient" autoContrast gradient={{ from: 'oklch(0.32 0.12 265)', to: 'oklch(0.28 0.1 270)' }}>
        Dark OKLCH
      </Button>
      <Button
        variant="gradient"
        autoContrast
        gradient={{ from: 'color(srgb-linear 0.2 0.2 0.2)', to: 'color(srgb-linear 0.2 0.2 0.2)' }}
      >
        Linear mid
      </Button>
      <Button variant="gradient" autoContrast gradient={{ from: 'rgba(0, 0, 0, 0.5)', to: 'rgba(0, 0, 0, 0.5)' }}>
        Translucent fallback
      </Button>
    </div>
  ),
  parameters: desc(
    '`autoContrast` compares actual WCAG contrast ratios instead of a luminance threshold: mid-tone `#aaa` stops pick the dark foreground (`--minis-contrast-dark`), and explicit `oklch()` stops resolve in the browser to the same wide-gamut-aware choice (light `oklch()` stops pick dark text, dark `oklch()` stops pick light text). Dense `color(srgb-linear 0.2 0.2 0.2)` stops also pick the dark foreground by ratio. Translucent stops (alpha below 1) and unsupported syntax fall back to the default `text-primary-foreground` (`--minis-primary-foreground` on gradient) instead of claiming contrast. Mixed light/dark stops receive the better worst-case side, which is not guaranteed accessible for arbitrary stops.',
  ),
}

export const PopularGradients: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      {popularGradients.map((preset) => (
        <Button
          key={preset.name}
          variant="gradient"
          autoContrast
          gradient={{ from: preset.from, to: preset.to, deg: preset.deg }}
          before={<IconSparkles aria-hidden="true" />}
          after={<IconArrowRight aria-hidden="true" />}
        >
          {preset.name}
        </Button>
      ))}
    </div>
  ),
  parameters: desc(
    'Popular two-stop presets from the WebGradients featured collection (Warm Flame, Night Fade, Juicy Peach, Sunny Morning, Malibu Beach, True Sunset, Plum Plate, Deep Blue) rendered through `gradient={{ from, to, deg }}` with `autoContrast`. Presets are story fixtures only, not library API: the example uses popular two-stop presets because the API supports two gradient stops (Mantine precedent), so multi-stop originals are reduced to their two ends. `autoContrast` picks the higher worst-case WCAG contrast foreground per button; translucent (alpha below 1) or unsupported stops fall back to `text-primary-foreground`. Labels and before/after icons inherit the chosen foreground.',
  ),
}

export const GradientHover: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      <Button
        variant="gradient"
        gradient={{
          from: '#1d4ed8',
          to: '#7c3aed',
          deg: 45,
          hover: { from: '#0f766e', to: '#1e3a8a', deg: 90 },
        }}
      >
        Custom hover stops
      </Button>
      <Button variant="gradient" gradient={{ from: '#1d4ed8', to: '#7c3aed', hover: { to: '#0f766e' } }}>
        Hover end only
      </Button>
      <Button variant="gradient" gradient={{ from: '#1d4ed8', to: '#7c3aed', hover: { deg: 180 } }}>
        Hover angle only
      </Button>
      <Button
        variant="gradient"
        hover="brighten"
        gradient={{ from: '#1d4ed8', to: '#7c3aed', hover: { from: '#0f766e', to: '#1e3a8a' } }}
      >
        Brighten overrides stops
      </Button>
      <Button
        variant="gradient"
        hover="darken"
        gradient={{ from: '#1d4ed8', to: '#7c3aed', hover: { from: '#0f766e', to: '#1e3a8a' } }}
      >
        Darken overrides stops
      </Button>
      <Button
        variant="gradient"
        hover="none"
        gradient={{ from: '#1d4ed8', to: '#7c3aed', hover: { from: '#0f766e', to: '#1e3a8a' } }}
      >
        None disables stops
      </Button>
      <Button
        variant="gradient"
        hover="glow"
        gradient={{
          from: '#1d4ed8',
          to: '#7c3aed',
          glow: '#fde68a',
          hover: { from: '#0f766e', to: '#1e3a8a' },
        }}
      >
        Glow overrides stops
      </Button>
    </div>
  ),
  parameters: desc(
    '`gradient.hover` supplies hover stops and angle for `variant="gradient"`; any missing field falls back to the main gradient value. The Button writes `--minis-button-gradient-hover-from`, `--minis-button-gradient-hover-to`, and `--minis-button-gradient-hover-deg` only while `hover="auto"`; in that mode the stops replace the default gradient brighten hover. An explicit `hover="brighten"`, `hover="darken"`, `hover="glow"`, or `hover="none"` overrides the stops — brightness filters for brighten/darken, the pointer-following highlight colored by `gradient.glow` for glow, and no hover feedback for none while keeping the focus ring and active press. The stops apply only to the gradient variant. `autoContrast` evaluates the main gradient stops only, so choose hover stops that keep the foreground readable.',
  ),
}

export const Effects: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      <Button effect="sheen" before={<IconSparkles aria-hidden="true" />} after={<IconArrowRight aria-hidden="true" />}>
        Sheen
      </Button>
      <Button
        variant="gradient"
        gradient={{ from: '#1d4ed8', to: '#7c3aed', deg: 45 }}
        effect="flow"
        before={<IconBolt aria-hidden="true" />}
        after={<IconArrowRight aria-hidden="true" />}
      >
        Flow
      </Button>
      <Button
        variant="gradient"
        gradient={{ from: '#1d4ed8', to: '#7c3aed' }}
        effect={{ kind: 'flow', color: '#fde68a' }}
        before={<IconBolt aria-hidden="true" />}
        after={<IconArrowRight aria-hidden="true" />}
      >
        Flow color
      </Button>
      <Button
        variant="gradient"
        effect="flow"
        before={<IconBolt aria-hidden="true" />}
        after={<IconArrowRight aria-hidden="true" />}
      >
        Flow default stops
      </Button>
      <Button effect="border" before={<IconCheck aria-hidden="true" />} after={<IconArrowRight aria-hidden="true" />}>
        Border
      </Button>
    </div>
  ),
  parameters: desc(
    'Three CSS-only effects selectable with `effect`: `sheen` sweeps a highlight across the surface (2000ms), `flow` pans the gradient fill (3000ms, requires `variant="gradient"` and is ignored otherwise), and `border` moves a highlight around the perimeter (2500ms). Flow examples pass explicit contrasting gradient stops so the gradient is visible in the default light theme, where the default `--minis-primary` and `--minis-accent` tokens are both `#2563eb`; "Flow default stops" keeps the token stops and stays visibly animated through the derived highlight middle stop. `color` overrides that middle stop (here `#fde68a`). All effects run with the default `always` trigger, clip to the control radius, and add no layout shift. Every sample keeps its caption label and `before`/`after` icons; decorative layers paint behind them and ignore pointer events.',
  ),
}

export const EffectTriggers: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      <Button
        effect={{ kind: 'sheen', trigger: 'hover' }}
        before={<IconSparkles aria-hidden="true" />}
        after={<IconArrowRight aria-hidden="true" />}
      >
        Hover sheen
      </Button>
      <Button
        variant="gradient"
        gradient={{ from: '#1d4ed8', to: '#7c3aed' }}
        effect={{ kind: 'flow', trigger: 'hover' }}
        before={<IconBolt aria-hidden="true" />}
        after={<IconArrowRight aria-hidden="true" />}
      >
        Hover flow
      </Button>
      <Button
        variant="gradient"
        effect={{ kind: 'border', trigger: 'hover', duration: 1200, color: '#ffffff' }}
        before={<IconCheck aria-hidden="true" />}
        after={<IconArrowRight aria-hidden="true" />}
      >
        Hover border
      </Button>
    </div>
  ),
  parameters: desc(
    'The object form configures `trigger`, `duration` in milliseconds, and an optional highlight `color`. `trigger: "hover"` keeps the effect still until hover or keyboard focus-visible, while the default trigger is `always`; disabled, loading, and aria-disabled buttons stay paused even when hovered or focused. For `flow`, `color` becomes the middle gradient stop; when omitted, flow derives a highlight middle stop from the gradient `to` stop and `--minis-primary-foreground` so it stays visible even with equal default stops. Each sample keeps its label and before/after icons.',
  ),
}

export const EffectSizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      {sizeControl.options.map((size) => (
        <Button
          key={size}
          size={size}
          effect="sheen"
          before={<IconSparkles aria-hidden="true" />}
          after={<IconArrowRight aria-hidden="true" />}
        >
          {capitalize(size)}
        </Button>
      ))}
      {sizeControl.options.map((size) => (
        <Button
          key={size}
          variant="gradient"
          size={size}
          gradient={{ from: '#1d4ed8', to: '#7c3aed', deg: 45 }}
          effect="flow"
          before={<IconBolt aria-hidden="true" />}
          after={<IconArrowRight aria-hidden="true" />}
        >
          {capitalize(size)}
        </Button>
      ))}
      {sizeControl.options.map((size) => (
        <Button
          key={size}
          size={size}
          effect="border"
          before={<IconCheck aria-hidden="true" />}
          after={<IconArrowRight aria-hidden="true" />}
        >
          {capitalize(size)}
        </Button>
      ))}
    </div>
  ),
  parameters: desc(
    'All three effects at `sm`, `md`, and `lg`: the decorations stay inside the control radius and leave height, padding, gap, and slots unchanged. Flow buttons use explicit contrasting gradient stops; labels and before/after icons stay visible above the decoration at every size.',
  ),
}

export const EffectStates: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      <Button
        variant="gradient"
        gradient={{ from: '#1d4ed8', to: '#7c3aed', deg: 45 }}
        effect="flow"
        loading
        before={<IconBolt aria-hidden="true" />}
        after={<IconArrowRight aria-hidden="true" />}
      >
        Loading
      </Button>
      <Button
        effect="sheen"
        loading
        before={<IconSparkles aria-hidden="true" />}
        after={<IconArrowRight aria-hidden="true" />}
      >
        Loading
      </Button>
      <Button
        variant="gradient"
        gradient={{ from: '#1d4ed8', to: '#7c3aed', deg: 45 }}
        effect="flow"
        disabled
        before={<IconBolt aria-hidden="true" />}
        after={<IconArrowRight aria-hidden="true" />}
      >
        Disabled
      </Button>
      <Button
        effect="border"
        disabled
        before={<IconCheck aria-hidden="true" />}
        after={<IconArrowRight aria-hidden="true" />}
      >
        Disabled
      </Button>
    </div>
  ),
  parameters: desc(
    'Effects stop on `loading` and `disabled`: the loading button pauses motion and hides the decorative overlay while its spinner stays on top of every layer, and disabled buttons dim their label and icons without motion. With `prefers-reduced-motion: reduce` the static fill remains and the decorative layers are hidden; `forced-colors: active` removes the decorative effects.',
  ),
}

export const HoverModes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      <Button hover="auto">Auto</Button>
      <Button hover="brighten">Brighten</Button>
      <Button hover="darken">Darken</Button>
      <Button hover="glow" gradient={{ glow: '#fde68a' }}>
        Glow
      </Button>
      <Button hover="none">No hover</Button>
      <Button variant="gradient" gradient={{ from: '#1d4ed8', to: '#7c3aed' }}>
        Gradient auto
      </Button>
      <Button variant="gradient" hover="brighten" gradient={{ from: '#1d4ed8', to: '#7c3aed' }}>
        Gradient brighten
      </Button>
      <Button variant="gradient" hover="darken" gradient={{ from: '#1d4ed8', to: '#7c3aed' }}>
        Gradient darken
      </Button>
      <Button variant="gradient" hover="glow" gradient={{ from: '#1d4ed8', to: '#7c3aed', glow: '#fde68a' }}>
        Gradient glow
      </Button>
      <Button variant="gradient" hover="none" gradient={{ from: '#1d4ed8', to: '#7c3aed' }}>
        Gradient no hover
      </Button>
    </div>
  ),
  parameters: desc(
    '`hover` defaults to `auto`: primary, secondary, outline, ghost, and destructive keep their semantic hover and active fills, while gradient gets a visible brighten hover (default `1.08`) or its `gradient.hover` stops. `brighten` and `darken` override every variant hover with a brightness filter (defaults `1.08` and `0.92`, customizable through the inherited `--minis-button-hover-brighten` and `--minis-button-hover-darken` custom properties); active press still uses `--minis-pressed-brightness`. `glow` replaces hover fills and filters with a pointer-following radial highlight colored by `gradient.glow` (moved by mouse or pen only, hidden when disabled or under forced colors, and static centered under reduced motion); it overrides `gradient.hover` stops. `none` removes hover feedback for every variant while focus-visible keeps its ring and active press remains. The mode is mirrored to `data-hover`, hover changes add no layout shift, disabled and `aria-disabled` controls never show hover or active feedback, and labels, icons, and spinner stay above decorative layers.',
  ),
}

export const GlowHover: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      <Button hover="glow" before={<IconSparkles aria-hidden="true" />} after={<IconArrowRight aria-hidden="true" />}>
        Pointer glow
      </Button>
      <Button
        variant="gradient"
        hover="glow"
        gradient={{ from: '#1d4ed8', to: '#7c3aed', deg: 45, glow: '#fde68a' }}
        before={<IconSparkles aria-hidden="true" />}
        after={<IconArrowRight aria-hidden="true" />}
      >
        Gradient glow
      </Button>
      <Button
        variant="gradient"
        hover="glow"
        effect="flow"
        gradient={{
          from: '#1d4ed8',
          to: '#7c3aed',
          deg: 45,
          glow: '#fde68a',
          hover: { from: '#0f766e', to: '#1e3a8a', deg: 90 },
        }}
        before={<IconBolt aria-hidden="true" />}
        after={<IconArrowRight aria-hidden="true" />}
      >
        Flow glow
      </Button>
      <Button
        hover="glow"
        effect="sheen"
        gradient={{ glow: '#f472b6' }}
        before={<IconSparkles aria-hidden="true" />}
        after={<IconArrowRight aria-hidden="true" />}
      >
        Sheen glow
      </Button>
      <Button
        variant="outline"
        hover="glow"
        gradient={{ glow: '#f472b6' }}
        before={<IconSparkles aria-hidden="true" />}
      >
        Outline glow
      </Button>
      <Button
        variant="gradient"
        hover="glow"
        disabled
        gradient={{ from: '#1d4ed8', to: '#7c3aed', glow: '#fde68a' }}
        before={<IconSparkles aria-hidden="true" />}
      >
        Disabled glow
      </Button>
      <Button
        Component="a"
        href="#button"
        hover="glow"
        onClick={preventLinkNavigation}
        gradient={{ glow: '#fde68a' }}
        before={<IconSparkles aria-hidden="true" />}
      >
        Anchor glow
      </Button>
    </div>
  ),
  parameters: desc(
    'Move the pointer across these buttons in Canvas to drive the live cursor-following glow. `hover="glow"` tracks a mouse or pen pointer (touch pointers are ignored) and writes `--minis-button-cursor-x`/`--minis-button-cursor-y` in pixels from the root top-left corner plus `--minis-button-glow-opacity: 1` straight to the root once per animation frame without re-rendering; leaving, a cancelled pointer, or blur clears only `--minis-button-glow-opacity` so the layer fades out at the retained `--minis-button-cursor-x`/`--minis-button-cursor-y` position without snapping to center; unmount or turning tracking off (disabled/loading/`aria-disabled`/leaving glow mode) removes all three so stale glow cannot reappear. The default highlight is `color-mix(in oklch, transparent, currentColor 20%)`; `gradient.glow` sets `--minis-button-glow-color` and applies to every variant while the mode is `glow`. `Flow glow` combines flow animation with a custom glow color and ignores its `gradient.hover` stops; `Sheen glow` composes the glow with the sheen overlay. The glow layer paints on `::after` with `z-index: -1`, `pointer-events: none`, and an isolated radius clip, so the label, before/after icons, and spinner stay above it and inherit the foreground color. Disabled, loading, and `aria-disabled` controls (including a caller-supplied `aria-disabled` prop with boolean `true` or string `"true"`) never show the layer and keep the not-allowed cursor: the layer hides immediately without an opacity tail, tracking turns off clears the cursor/opacity properties, and re-enabling starts without stale glow until the pointer moves again; `prefers-reduced-motion: reduce` stops following the pointer and shows a static centered highlight with no fade; `forced-colors: active` hides the glow layer. Focus-visible ring, active press brightness, and the demo anchor `preventDefault` handler remain intact.',
  ),
}

export const States: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      <Button>Default</Button>
      <Button disabled>Disabled</Button>
      <Button loading>Loading</Button>
    </div>
  ),
  parameters: desc(
    'Default, disabled, and loading. A disabled button uses the disabled opacity token, shows a not-allowed cursor, shows no hover or active change, and ignores clicks; a loading button swaps the label for a spinner, sets `aria-busy`, and blocks clicks. Hover, pressed, and focus states follow the pointer and the keyboard.',
  ),
}

export const CursorStates: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      <Button>Enabled</Button>
      <Button disabled>Disabled</Button>
      <Button hover="brighten" disabled>
        Disabled brighten
      </Button>
      <Button variant="gradient" disabled gradient={{ from: '#1d4ed8', to: '#7c3aed' }}>
        Disabled gradient
      </Button>
      <Button Component="a" href="#button" onClick={preventLinkNavigation}>
        Enabled anchor
      </Button>
      <Button Component="a" href="#button" disabled onClick={preventLinkNavigation}>
        Disabled anchor
      </Button>
      <Button
        variant="gradient"
        Component="a"
        href="#button"
        disabled
        onClick={preventLinkNavigation}
        gradient={{ from: '#1d4ed8', to: '#7c3aed' }}
      >
        Disabled gradient anchor
      </Button>
    </div>
  ),
  parameters: desc(
    'Enabled buttons and anchors use `cursor: pointer`. Disabled native buttons and `aria-disabled` anchors use `cursor: not-allowed` and keep the disabled opacity token. Hover and active fills and brightness are gated on `:not(:disabled):not([aria-disabled="true"])`, so disabled controls show no hover or active change in any `hover` mode while the keyboard focus ring remains available on focusable roots.',
  ),
}

export const Disabled: Story = {
  args: { disabled: true },
  parameters: desc(
    'A disabled button keeps its size and label, uses the disabled opacity token and not-allowed cursor, ignores pointer input, and shows no hover or active feedback.',
  ),
}

export const Loading: Story = {
  args: { loading: true },
  parameters: desc('`loading` keeps the button width, hides the label, and shows a spinner with `aria-busy`.'),
}

export const WithIcons: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      <Button before={<IconPlus aria-hidden="true" />}>Create</Button>
      <Button variant="outline" after={<IconDownload aria-hidden="true" />}>
        Download
      </Button>
      <Button
        variant="ghost"
        size="sm"
        before={<IconPlus aria-hidden="true" />}
        after={<IconDownload aria-hidden="true" />}
      >
        Both slots
      </Button>
    </div>
  ),
  parameters: desc(
    'The `before` and `after` slots place icons inside the button; the icon size follows the button size and the gap uses the control gap token.',
  ),
}

export const Stretched: Story = {
  args: { stretched: true },
  parameters: desc(
    '`stretched` fills the container width. Combine it with a form or a card footer for full-width actions.',
  ),
}

export const AsAnchor: Story = {
  args: { Component: 'a', href: '#button', onClick: preventLinkNavigation, children: 'Open link' },
  parameters: desc(
    '`Component` and `href` render the same look on an anchor, including the pointer cursor and enabled-only hover and active feedback. The hover and active fills stay the same as on the native button. This story passes an `onClick` handler that calls `event.preventDefault()` so clicking demonstrates the anchor without changing the Storybook URL hash; a real anchor navigates normally unless its handler prevents the default.',
  ),
}

export const DisabledAnchor: Story = {
  args: {
    Component: 'a',
    href: '#button',
    disabled: true,
    onClick: preventLinkNavigation,
    children: 'Disabled link',
  },
  parameters: desc(
    'A disabled anchor sets `aria-disabled`, shows a not-allowed cursor with no hover or active change, and blocks click navigation because anchors have no native `disabled` attribute. The story also passes the demo `onClick` preventDefault handler, but Button stops the click before calling it while disabled.',
  ),
}

export const GradientAnchor: Story = {
  args: {
    Component: 'a',
    href: '#button',
    onClick: preventLinkNavigation,
    variant: 'gradient',
    gradient: {
      from: '#1d4ed8',
      to: '#7c3aed',
      deg: 45,
      hover: { from: '#0f766e', to: '#1e3a8a', deg: 90 },
    },
    effect: 'flow',
    before: <IconSparkles aria-hidden="true" />,
    after: <IconArrowRight aria-hidden="true" />,
    children: 'Gradient link',
  },
  parameters: desc(
    '`variant="gradient"`, contrasting `gradient` stops, `gradient.hover`, `hover`, `foreground`, `autoContrast`, and `effect` all work on `Component="a"`: explicit stops keep the gradient and the `flow` animation (with its derived highlight middle stop) visible in the default light theme, hover swaps to the custom hover stops, and the anchor keeps the same label, before/after slots, radius, pointer cursor, and disabled contract with the content above decorative layers. The demo `onClick` calls `event.preventDefault()` so clicking the link does not change the Storybook URL hash.',
  ),
}
