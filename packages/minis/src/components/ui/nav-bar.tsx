import { ControlSlot, ControlsContext, useControl } from '@unibridge/react'
import type { ComponentProps, ReactNode } from 'react'
import { useContext } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { FixedBar } from './fixed-bar'
import type { FixedBarProps } from './fixed-bar'
import { IconButton } from './icon-button'
import { ChevronLeftIcon } from './icons'

const navBarRecipe = defineVariants({
  slots: {
    base: 'pr-safe-right pl-safe-left',
    row: 'flex min-h-control-lg items-center gap-space-2 px-space-3 py-space-2 md:gap-space-3 md:px-space-4',
    leading: 'flex shrink-0 items-center gap-space-2',
    title: 'min-w-0 flex-1 truncate',
    actions: 'flex shrink-0 items-center gap-space-2',
    back: 'shrink-0',
  },
})

const navBarVariants = tv(navBarRecipe)

type NavBarBackPolicy = 'auto' | 'never' | 'always'

type NavBarProps = Omit<ComponentProps<'div'>, 'title' | 'children'> &
  VariantProps<typeof navBarVariants> & {
    /** Title content; caller supplies the heading component/level (baseline `<Subheadline weight="2">`). */
    title?: ReactNode
    /** Caller controls shown after an in-app back control and before the title. */
    leading?: ReactNode
    /** Trailing actions; caller composes existing Button/IconButton/Popover/ActionSheet. */
    actions?: ReactNode
    /** Back visibility policy. Default `'auto'`. `'never'`/`'always'` are the explicit override. */
    back?: NavBarBackPolicy
    /** Accessible name for the in-app back control. Default `'Back'`. */
    backLabel?: string
    /** Passed through to FixedBar with the same vocabulary/defaults. */
    position?: FixedBarProps['position']
    /** Passed through to FixedBar with the same vocabulary/defaults. */
    filled?: FixedBarProps['filled']
  }

type NavBarBackButtonProps = {
  label: string
  className: string
  onClick: () => void
}

function NavBarBackButton({ label, className, onClick }: NavBarBackButtonProps) {
  return (
    <IconButton size="md" aria-label={label} data-slot="nav-bar-back" className={className} onClick={onClick}>
      <ChevronLeftIcon />
    </IconButton>
  )
}

type NavBarLeadingOnlyProps = {
  leading: ReactNode
  leadingClassName: string
}

function NavBarLeadingOnly({ leading, leadingClassName }: NavBarLeadingOnlyProps) {
  if (leading == null) return null
  return (
    <div data-slot="nav-bar-leading" className={leadingClassName}>
      {leading}
    </div>
  )
}

type NavBarControlBackProps = NavBarLeadingOnlyProps & {
  label: string
  backClassName: string
}

/** The single fallback presentation path used by `auto` and by `always` in fallback mode. */
function NavBarControlBack({ label, leading, leadingClassName, backClassName }: NavBarControlBackProps) {
  if (leading != null) {
    return (
      <div data-slot="nav-bar-leading" className={leadingClassName}>
        <ControlSlot
          name="backButton"
          render={(state) => <NavBarBackButton label={label} onClick={state.press} className={backClassName} />}
        />
        {leading}
      </div>
    )
  }

  return (
    <ControlSlot
      name="backButton"
      render={(state) => (
        <div data-slot="nav-bar-leading" className={leadingClassName}>
          <NavBarBackButton label={label} onClick={state.press} className={backClassName} />
        </div>
      )}
    />
  )
}

type NavBarAlwaysBackProps = NavBarLeadingOnlyProps & {
  label: string
  backClassName: string
}

/** `always` reads the back snapshot once and renders exactly one fallback or native branch. */
function NavBarAlwaysBack({ label, leading, leadingClassName, backClassName }: NavBarAlwaysBackProps) {
  const snapshot = useControl('backButton')

  if (snapshot.mode === 'fallback') {
    return (
      <NavBarControlBack
        label={label}
        leading={leading}
        leadingClassName={leadingClassName}
        backClassName={backClassName}
      />
    )
  }

  if (snapshot.mode === 'native' && snapshot.visible) {
    return (
      <div data-slot="nav-bar-leading" className={leadingClassName}>
        <NavBarBackButton label={label} onClick={snapshot.press} className={backClassName} />
        {leading}
      </div>
    )
  }

  return <NavBarLeadingOnly leading={leading} leadingClassName={leadingClassName} />
}

type NavBarBackControlProps = NavBarLeadingOnlyProps & {
  policy: NavBarBackPolicy
  label: string
  backClassName: string
}

/**
 * Guarded back presentation. Mounts only `ControlSlot`/`useControl` children when a
 * controls context exists, so bare renders never throw and never show an in-app back.
 */
function NavBarBackControl({ policy, label, leading, leadingClassName, backClassName }: NavBarBackControlProps) {
  const controls = useContext(ControlsContext)

  if (controls == null || policy === 'never') {
    return <NavBarLeadingOnly leading={leading} leadingClassName={leadingClassName} />
  }

  if (policy === 'auto') {
    return (
      <NavBarControlBack
        label={label}
        leading={leading}
        leadingClassName={leadingClassName}
        backClassName={backClassName}
      />
    )
  }

  return (
    <NavBarAlwaysBack
      label={label}
      leading={leading}
      leadingClassName={leadingClassName}
      backClassName={backClassName}
    />
  )
}

/**
 * The adaptive top bar: composes `FixedBar` at the top edge with `leading`, `title`,
 * and `actions` slots and renders the in-app fallback presentation of the host back
 * control under the approved `auto | never | always` policy.
 */
function NavBar({
  title,
  leading,
  actions,
  back = 'auto',
  backLabel = 'Back',
  position,
  filled,
  className,
  ref,
  ...props
}: NavBarProps) {
  const slots = navBarVariants()

  return (
    <FixedBar
      side="top"
      position={position}
      filled={filled}
      data-slot="nav-bar"
      className={slots.base({ className })}
      ref={ref}
      {...props}
    >
      <div data-slot="nav-bar-row" className={slots.row()}>
        <NavBarBackControl
          policy={back}
          label={backLabel}
          leading={leading}
          leadingClassName={slots.leading()}
          backClassName={slots.back()}
        />
        {title != null ? (
          <div data-slot="nav-bar-title" className={slots.title()}>
            {title}
          </div>
        ) : null}
        {actions != null ? (
          <div data-slot="nav-bar-actions" className={slots.actions()}>
            {actions}
          </div>
        ) : null}
      </div>
    </FixedBar>
  )
}

export { NavBar, navBarVariants }
export type { NavBarBackPolicy, NavBarProps }
