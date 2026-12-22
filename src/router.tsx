import { createRouter as createTanStackRouter } from '@tanstack/react-router'
import { getGlobalStartContext } from '@tanstack/react-start'
import { routeTree } from './routeTree.gen'
import { localeRewrite } from '@/lib/i18n'

export function getRouter() {
  const router = createTanStackRouter({
    routeTree,
    scrollRestoration: true,
    // /fr/… pages: the router sees them without /fr and adds it back to links (src/lib/i18n.ts)
    rewrite: localeRewrite(),
    // The Content-Security-Policy nonce of a page rendered on request (src/start.ts)
    ssr: { nonce: getGlobalStartContext()?.nonce },
  })

  return router
}
