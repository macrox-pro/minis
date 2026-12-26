import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import type { ReactNode } from 'react'

import { MinisPortal, useMinisTheme } from '@macrox-pro/minis'
import { desc } from '../src/story'

const TOKEN_SWATCHES = [
  { label: 'background', cls: 'bg-background text-foreground border border-border' },
  { label: 'secondary', cls: 'bg-secondary text-foreground border border-border' },
  { label: 'surface', cls: 'bg-surface text-foreground border border-border' },
  { label: 'header', cls: 'bg-header text-foreground border border-border' },
  { label: 'bottom-bar', cls: 'bg-bottom-bar text-foreground border border-border' },
  { label: 'primary', cls: 'bg-primary text-primary-foreground' },
  { label: 'accent', cls: 'bg-accent text-accent-foreground' },
  { label: 'destructive', cls: 'bg-destructive text-destructive-foreground' },
] as const

const SHADOWS = [
  { label: 'elevated', cls: 'shadow-elevated' },
  { label: 'overlay', cls: 'shadow-overlay' },
  { label: 'bar', cls: 'shadow-bar' },
] as const

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-space-2">
      <p className="text-size-caption-1 leading-caption-1 font-weight-2 tracking-wide text-section-header uppercase">
        {title}
      </p>
      {children}
    </section>
  )
}

function ColorSwatches() {
  return (
    <div className="grid grid-cols-2 gap-space-3 sm:grid-cols-4">
      {TOKEN_SWATCHES.map((swatch) => (
        <div
          key={swatch.label}
          className={`rounded-control p-space-3 text-size-caption-1 leading-caption-1 font-weight-2 ${swatch.cls}`}
        >
          {swatch.label}
        </div>
      ))}
    </div>
  )
}

function TextTokenSamples() {
  return (
    <div className="flex flex-col gap-space-2 text-size-subheadline-2 leading-subheadline-2">
      <p className="m-0">
        Foreground and <span className="text-muted-foreground">muted foreground</span> text.
      </p>
      <p className="m-0">
        The <span className="text-link underline">link</span> color and the{' '}
        <span className="font-weight-2 text-accent">accent</span> text color.
      </p>
      <p className="m-0">
        <span className="text-destructive">Destructive</span> and <span className="text-success">success</span> text.
      </p>
      <p className="m-0">
        A <span className="rounded-control border border-border">bordered</span> chip and a{' '}
        <span className="rounded-control bg-secondary">secondary</span> chip.
      </p>
    </div>
  )
}

function PortalProbe() {
  const [showPortal, setShowPortal] = useState(false)
  return (
    <div className="flex flex-col items-start gap-space-3 rounded-surface border border-border bg-surface p-space-4">
      <p className="m-0 text-size-subheadline-2 leading-subheadline-2 text-muted-foreground">
        The probe renders through MinisPortal into the portal root and inherits the theme and accent tokens.
      </p>
      <button
        type="button"
        onClick={() => setShowPortal((open) => !open)}
        className="rounded-control bg-primary px-space-3 py-space-2 text-size-subheadline-2 leading-subheadline-2 font-weight-2 text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {showPortal ? 'Hide MinisPortal Probe' : 'Mount MinisPortal Probe'}
      </button>
      {showPortal ? (
        <MinisPortal>
          <div
            role="status"
            className="fixed right-space-4 bottom-space-4 left-space-4 z-50 rounded-surface border border-border bg-surface px-space-4 py-space-3 text-size-subheadline-2 leading-subheadline-2 text-foreground shadow-overlay sm:left-auto"
          >
            Portaled into <code className="text-accent">[data-minis-portal-root]</code> with inherited theme and accent
            tokens.
          </div>
        </MinisPortal>
      ) : null}
    </div>
  )
}

function ElevationSamples() {
  return (
    <div className="flex flex-wrap gap-space-6">
      {SHADOWS.map((shadow) => (
        <div
          key={shadow.label}
          className={`flex h-24 w-24 items-center justify-center rounded-surface bg-surface text-size-caption-1 leading-caption-1 text-muted-foreground ${shadow.cls}`}
        >
          {shadow.label}
        </div>
      ))}
    </div>
  )
}

const SPACING = [
  { height: 'h-space-1', value: '0.25rem' },
  { height: 'h-space-2', value: '0.5rem' },
  { height: 'h-space-3', value: '0.75rem' },
  { height: 'h-space-4', value: '1rem' },
  { height: 'h-space-5', value: '1.25rem' },
  { height: 'h-space-6', value: '1.5rem' },
]

function SpacingSamples() {
  return (
    <dl className="grid gap-space-2 text-size-caption-1 leading-caption-1">
      {SPACING.map(({ height, value }) => (
        <div key={height} className="flex items-center gap-space-4">
          <dt>
            <code>{height}</code>
          </dt>
          <dd className="m-0 flex items-center gap-space-3">
            <span className={`${height} w-24 rounded-full bg-primary`} />
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function FoundationPreview() {
  const { colorScheme, mode } = useMinisTheme()
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-space-6">
      <header className="flex flex-col gap-space-1 border-b border-border pb-space-4">
        <p className="text-size-caption-1 leading-caption-1 font-weight-2 tracking-wide text-section-header uppercase">
          @macrox-pro/minis — Foundation Probe
        </p>
        <h1 className="text-size-title-3 leading-title-3 font-weight-2 text-foreground">
          Semantic Tokens, Accents & Portal Root
        </h1>
        <p className="text-size-subheadline-2 leading-subheadline-2 text-muted-foreground">
          Active scheme: <span className="font-weight-2 text-accent">{colorScheme}</span> (mode: {mode}). Switch Theme
          and Accent in the Storybook toolbar to verify token and portal propagation.
        </p>
      </header>
      <ColorSwatches />
      <TextTokenSamples />
      <PortalProbe />
      <Section title="Elevation">
        <ElevationSamples />
      </Section>
      <Section title="Spacing">
        <SpacingSamples />
      </Section>
    </div>
  )
}

const meta: Meta = {
  title: 'Foundation/Tokens & Portal',
  parameters: {
    docs: {
      description: {
        component:
          'The Foundation probe renders the semantic color swatches, the link and accent text tokens, the portal propagation check, the three elevation roles, and the six spacing steps. Switch the Theme and Accent toolbar globals to verify token and portal propagation.',
      },
    },
  },
}

export default meta

type Story = StoryObj

export const Overview: Story = {
  render: () => <FoundationPreview />,
  parameters: desc(
    'The whole probe in one place under the theme picked in the toolbar: colors, the portal check, elevation, and spacing.',
  ),
}

export const Colors: Story = {
  render: () => <ColorSwatches />,
  parameters: desc(
    'The semantic color roles: the five surfaces (background, secondary, surface, header, bottom-bar) with their border, and the three filled roles (primary, accent, destructive). Switch Theme to see the dark set.',
  ),
}

export const TextTokens: Story = {
  render: () => <TextTokenSamples />,
  parameters: desc(
    'The text color roles: foreground, muted foreground, link, accent, destructive, and success, plus the border color.',
  ),
}

export const Portal: Story = {
  render: () => <PortalProbe />,
  parameters: desc(
    'MinisPortal mounts content into the portal root under the provider, so an overlay keeps the active theme. Press the button: the status card appears in the bottom-right corner of the story viewport.',
  ),
}

export const Elevation: Story = {
  render: () => <ElevationSamples />,
  parameters: desc(
    'The three elevation roles: `elevated` for raised cards, `overlay` for dialogs and snackbars, and `bar` for pinned chrome. Each is a shadow token that follows the color scheme.',
  ),
}

export const Spacing: Story = {
  render: () => <SpacingSamples />,
  parameters: desc(
    'The six-step layout scale from the smallest to the largest unit. At a 16px root the defaults are 4, 8, 12, 16, 20 and 24px. Use the same steps for padding, margins and gaps.',
  ),
}

export const Dark: Story = {
  globals: { colorScheme: 'dark' },
  render: () => <FoundationPreview />,
  parameters: desc('The same probe with the color scheme forced to dark through the story globals.'),
}

export const Auto: Story = {
  globals: {
    colorScheme: 'auto',
  },
  render: () => <FoundationPreview />,
  parameters: desc(
    'The color scheme follows the host. The Storybook host reports dark, so the probe renders the dark set here.',
  ),
}
