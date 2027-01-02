/** Shared English defaults for component-owned UI text. */
const DEFAULT_LABELS = {
  close: 'Close',
  previous: 'Previous',
  next: 'Next',
  pagination: 'Pagination',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  selectDate: 'Select date',
  chooseDate: 'Choose date',
  openCalendar: 'Open calendar',
  chooseTime: 'Choose time',
  openTimePicker: 'Open time picker',
  hours: 'Hours',
  minutes: 'Minutes',
  filter: 'Filter',
  clear: 'Clear',
  done: 'Done',
  back: 'Back',
  filterActive: 'Filter active',
  minimum: 'Minimum',
  maximum: 'Maximum',
  selectOptions: 'Select options',
  options: 'Options',
  searchOptions: 'Search options',
  search: 'Search',
  manageCustomOptions: 'Manage custom options',
  editOptions: 'Edit options',
  noOptions: 'No options',
  create: 'Create',
  deleteOption: 'Delete option',
  clearSelection: 'Clear selection',
  remove: 'Remove',
  pickColor: 'Pick color',
  red: 'Red',
  green: 'Green',
  blue: 'Blue',
  hex: 'Hex',
  hexDescription: '6 hex digits, optional #.',
  hexError: 'Enter 6 hex digits (for example #2563EB).',
  chooseColor: 'Choose color',
  tabs: 'Tabs',
  breadcrumb: 'Breadcrumb',
  pinDigitLabel: 'Digit',
  pinDigitCountConnector: 'of',
  multiSelectSummarySuffix: 'selected',
} as const

function formatFilterLabel(label: string) {
  return `${DEFAULT_LABELS.filter} ${label}`
}

function formatCreateOptionLabel(query: string) {
  return `${DEFAULT_LABELS.create} ${query}`
}

function formatDeleteOptionLabel(label: string) {
  return `${DEFAULT_LABELS.deleteOption} ${label}`
}

function formatRemoveLabel(label: string) {
  return `${DEFAULT_LABELS.remove} ${label}`
}

function formatMultiSelectSummaryLabel(count: number) {
  return `${count} ${DEFAULT_LABELS.multiSelectSummarySuffix}`
}

function formatPinDigitLabel(index: number, count: number) {
  return `${DEFAULT_LABELS.pinDigitLabel} ${index + 1} ${DEFAULT_LABELS.pinDigitCountConnector} ${count}`
}

export {
  DEFAULT_LABELS,
  formatCreateOptionLabel,
  formatDeleteOptionLabel,
  formatFilterLabel,
  formatPinDigitLabel,
  formatRemoveLabel,
  formatMultiSelectSummaryLabel,
}
