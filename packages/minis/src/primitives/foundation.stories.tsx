import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { MinisPortal, useMinisTheme } from './index'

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

function FoundationPreview() {
  const { colorScheme, mode } = useMinisTheme()
  const [showPortal, setShowPortal] = useState(false)

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-1 border-b border-border pb-4">
        <p className="text-xs font-semibold tracking-wide text-section-header uppercase">
          @macrox-pro/minis — Foundation Probe
        </p>
        <h1 className="text-xl font-semibold text-foreground">Semantic Tokens, Accents & Portal Root</h1>
        <p className="text-sm text-muted-foreground">
          Active scheme: <span className="font-medium text-accent">{colorScheme}</span> (mode: {mode}). Switch Theme and
          Accent in the Storybook toolbar to verify token and portal propagation.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TOKEN_SWATCHES.map((swatch) => (
          <div key={swatch.label} className={`rounded-lg p-3 text-xs font-medium ${swatch.cls}`}>
            {swatch.label}
          </div>
        ))}
      </section>

      <section className="space-y-2 rounded-xl border border-border bg-surface p-4">
        <p className="text-sm text-subtitle">
          Sample <span className="text-link underline">link token</span> and{' '}
          <span className="font-medium text-accent">accent text token</span>.
        </p>
        <button
          type="button"
          onClick={() => setShowPortal((open) => !open)}
          className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {showPortal ? 'Hide MinisPortal Probe' : 'Mount MinisPortal Probe'}
        </button>

        {showPortal ? (
          <MinisPortal>
            <div
              role="status"
              className="fixed right-4 bottom-4 z-50 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground shadow-lg"
            >
              Portaled into <code className="text-accent">[data-minis-portal-root]</code> with inherited theme and
              accent tokens.
            </div>
          </MinisPortal>
        ) : null}
      </section>

      <section className="space-y-2">
        <p className="text-xs font-semibold tracking-wide text-section-header uppercase">Elevation</p>
        <div className="flex gap-6">
          <div className="flex h-24 w-24 items-center justify-center rounded-surface bg-surface text-xs text-muted-foreground shadow-(--minis-shadow-elevated)">
            elevated
          </div>
          <div className="flex h-24 w-24 items-center justify-center rounded-surface bg-surface text-xs text-muted-foreground shadow-(--minis-shadow-overlay)">
            overlay
          </div>
          <div className="flex h-24 w-24 items-center justify-center rounded-surface bg-surface text-xs text-muted-foreground shadow-(--minis-shadow-bar)">
            bar
          </div>
        </div>
      </section>

      <section className="space-y-2">
        <p className="text-xs font-semibold tracking-wide text-section-header uppercase">Spacing</p>
        <div className="flex flex-col items-start gap-2">
          <div className="h-(--minis-space-1) w-24 rounded-full bg-primary" />
          <div className="h-(--minis-space-2) w-24 rounded-full bg-primary" />
          <div className="h-(--minis-space-3) w-24 rounded-full bg-primary" />
          <div className="h-(--minis-space-4) w-24 rounded-full bg-primary" />
          <div className="h-(--minis-space-5) w-24 rounded-full bg-primary" />
          <div className="h-(--minis-space-6) w-24 rounded-full bg-primary" />
        </div>
      </section>
    </div>
  )
}

const meta: Meta<typeof FoundationPreview> = {
  title: 'Foundation/Tokens & Portal',
  component: FoundationPreview,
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

type Story = StoryObj<typeof FoundationPreview>

export const Overview: Story = {}

export const Auto: Story = {
  globals: {
    colorScheme: 'auto',
  },
}
