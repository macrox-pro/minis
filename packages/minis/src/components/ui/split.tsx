import type { ComponentProps, ReactNode } from 'react'
import { createContext, useContext, useSyncExternalStore } from 'react'

import { defineVariants, tv } from '../../lib/cn'

const splitRecipe = defineVariants({
  slots: {
    base: 'flex w-full flex-col-reverse md:flex-row',
    menu: 'w-full shrink-0 border-t border-border bg-background md:w-56 md:border-t-0 md:border-r',
    content: 'min-w-0 flex-1 bg-background',
  },
  variants: {
    menuPosition: {
      start: {},
      end: {
        base: 'md:flex-row-reverse',
        menu: 'md:border-r-0 md:border-l',
      },
    },
  },
  defaultVariants: { menuPosition: 'start' },
})

const splitVariants = tv(splitRecipe)

type SplitMenuPosition = 'start' | 'end'

type SplitContextValue = {
  menuPosition: SplitMenuPosition
  narrow: boolean
}

const SplitContext = createContext<SplitContextValue | null>(null)

const MD_QUERY = '(min-width: 48rem)'

function subscribeNarrow(onStoreChange: () => void) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {}
  const media = window.matchMedia(MD_QUERY)
  media.addEventListener('change', onStoreChange)
  return () => media.removeEventListener('change', onStoreChange)
}

function getNarrowSnapshot() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return !window.matchMedia(MD_QUERY).matches
}

function getNarrowServerSnapshot() {
  return false
}

function useNarrow() {
  return useSyncExternalStore(subscribeNarrow, getNarrowSnapshot, getNarrowServerSnapshot)
}

function useSplit(): SplitContextValue {
  const value = useContext(SplitContext)
  if (value == null) throw new Error('useSplit must be used inside Split')
  return value
}

/**
 * The desktop menu-and-content split layout with width-based adaptivity.
 */
type SplitProps = Omit<ComponentProps<'div'>, 'content'> & {
  menu?: ReactNode
  content?: ReactNode
  menuPosition?: SplitMenuPosition
}

function Split({ menu, content, menuPosition = 'start', className, children, ...props }: SplitProps) {
  const narrow = useNarrow()
  const slots = splitVariants({ menuPosition })
  return (
    <SplitContext value={{ menuPosition, narrow }}>
      <div data-slot="split" className={slots.base({ className })} {...props}>
        {menu != null ? (
          <div data-slot="split-menu" className={slots.menu()}>
            {menu}
          </div>
        ) : null}
        {content != null ? (
          <div data-slot="split-content" className={slots.content()}>
            {content}
          </div>
        ) : null}
        {menu == null && content == null ? children : null}
      </div>
    </SplitContext>
  )
}

export { Split, splitVariants, useSplit }
export type { SplitMenuPosition, SplitProps }
