import type { ComponentProps, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { FixedBar } from './fixed-bar'
import type { FixedBarProps } from './fixed-bar'

const navBarRecipe = defineVariants({
  slots: {
    base: 'pr-safe-right pl-safe-left',
    row: 'flex min-h-control-lg items-center gap-space-2 px-space-3 py-space-2 md:gap-space-3 md:px-space-4',
    leading: 'flex shrink-0 items-center gap-space-2',
    title: 'min-w-0 flex-1 truncate',
    actions: 'flex shrink-0 items-center gap-space-2',
  },
})

const navBarVariants = tv(navBarRecipe)

type NavBarProps = Omit<ComponentProps<'div'>, 'title' | 'children'> &
  VariantProps<typeof navBarVariants> & {
    /** Title content; caller supplies the heading component/level (baseline `<Subheadline weight="2">`). */
    title?: ReactNode
    /** Caller controls before the title, such as app-owned back/navigation composition. */
    leading?: ReactNode
    /** Trailing actions; caller composes existing Button/IconButton/Popover/ActionSheet. */
    actions?: ReactNode
    /** Passed through to FixedBar with the same vocabulary/defaults. */
    position?: FixedBarProps['position']
    /** Passed through to FixedBar with the same vocabulary/defaults. */
    filled?: FixedBarProps['filled']
  }

/**
 * The adaptive top bar: composes `FixedBar` at the top edge with caller-owned
 * `leading`, `title`, and `actions` slots. Host fallback controls stay app-owned;
 * NavBar synthesizes no back control.
 */
function NavBar({ title, leading, actions, position, filled, className, ref, ...props }: NavBarProps) {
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
        {leading != null ? (
          <div data-slot="nav-bar-leading" className={slots.leading()}>
            {leading}
          </div>
        ) : null}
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
export type { NavBarProps }
