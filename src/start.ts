import { createMiddleware, createStart } from '@tanstack/react-start'
import { frenchRedirect } from '@/lib/locale-paths'

/**
 * Old or misspelled French addresses (`/fr/about`, `/fr/projects/musivo`, a trailing slash) get a
 * 301 to the French address (`/fr/a-propos`). It runs before the router, whose own canonical
 * redirect is a 307 that search engines treat as temporary.
 */
const frenchAddresses = createMiddleware().server(({ next, request }) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next()
  const url = new URL(request.url)
  const target = frenchRedirect(url.pathname)
  if (target === undefined) return next()
  return new Response(null, { status: 301, headers: { Location: `${target}${url.search}` } })
})

export const startInstance = createStart(() => ({
  requestMiddleware: [frenchAddresses],
}))
