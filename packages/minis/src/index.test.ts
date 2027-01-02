import { describe, expect, it } from 'vitest'

import * as root from './index'
import * as ui from './components/ui'

type UiPublicTypes = [
  ui.AccordionItem,
  ui.AccordionSingleProps,
  ui.AccordionMultipleProps,
  ui.TabsItem,
  ui.TabbarItem,
  ui.SegmentedControlItem,
  ui.TimelineItem,
  ui.StepsItem,
  ui.BreadcrumbsItem,
  ui.BreadcrumbsDivider,
  ui.SliderRangeValue,
  ui.ButtonGradient,
  ui.ButtonGradientHover,
  ui.ButtonHoverMode,
  ui.ButtonEffect,
  ui.ButtonEffectKind,
  ui.ButtonEffectTrigger,
  ui.ToggleProps,
  ui.ToggleGroupProps,
  ui.SnackbarOptions,
  ui.SnackbarProviderProps,
  ui.SortDirection,
  ui.Pin,
  ui.DayTypeStyle,
]

type RootPublicTypes = [
  root.AccordionItem,
  root.AccordionSingleProps,
  root.AccordionMultipleProps,
  root.TabsItem,
  root.TabbarItem,
  root.SegmentedControlItem,
  root.TimelineItem,
  root.StepsItem,
  root.BreadcrumbsItem,
  root.BreadcrumbsDivider,
  root.SliderRangeValue,
  root.ButtonGradient,
  root.ButtonGradientHover,
  root.ButtonHoverMode,
  root.ButtonEffect,
  root.ButtonEffectKind,
  root.ButtonEffectTrigger,
  root.ToggleProps,
  root.ToggleGroupProps,
  root.SnackbarOptions,
  root.SnackbarProviderProps,
  root.SortDirection,
  root.Pin,
  root.DayTypeStyle,
]

function publicTypesCompile() {
  const uiTypes: UiPublicTypes | null = null
  const rootTypes: RootPublicTypes | null = null
  return uiTypes === null && rootTypes === null
}

describe('public UI barrel exports', () => {
  it('exports the Breadcrumbs separator recipe through both barrels', () => {
    expect(typeof ui.breadcrumbsSeparatorVariants).toBe('function')
    expect(root.breadcrumbsSeparatorVariants).toBe(ui.breadcrumbsSeparatorVariants)
  })

  it('exports Toggle, ToggleGroup and SnackbarProvider through both UI barrels', () => {
    expect(root.Toggle).toBe(ui.Toggle)
    expect(root.toggleVariants).toBe(ui.toggleVariants)
    expect(root.ToggleGroup).toBe(ui.ToggleGroup)
    expect(root.toggleGroupVariants).toBe(ui.toggleGroupVariants)
    expect(root.SnackbarProvider).toBe(ui.SnackbarProvider)
    expect(typeof root.useSnackbar).toBe('function')
  })

  it('exports the referenced helper types through both barrels', () => {
    expect(publicTypesCompile()).toBe(true)
  })
})
