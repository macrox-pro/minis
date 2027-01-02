import { DEFAULT_TIMING } from './timing'

/** Time window in milliseconds that keeps consecutive typeahead keys in one search buffer. */
const TYPEAHEAD_RESET_MS = DEFAULT_TIMING.typeahead.options

export { TYPEAHEAD_RESET_MS }
