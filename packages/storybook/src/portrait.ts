/** An inline SVG portrait so the stories need no network image. */
export const portrait = (from: string, to: string) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="96" height="96" fill="url(#g)"/><circle cx="48" cy="38" r="16" fill="rgba(255,255,255,.85)"/><path d="M16 96c0-18 14-30 32-30s32 12 32 30z" fill="rgba(255,255,255,.85)"/></svg>`,
  )
