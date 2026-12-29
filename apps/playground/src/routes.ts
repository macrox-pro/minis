/** Build a public href for an app route under the deployment basepath. */
export function routeHref(to: string): string {
  const base = import.meta.env.BASE_URL || '/'
  const normalizedBase = base.endsWith('/') ? base : `${base}/`
  if (to === '/') return normalizedBase
  const path = to.startsWith('/') ? to.slice(1) : to
  return `${normalizedBase}${path}`
}
