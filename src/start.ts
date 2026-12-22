import { createCsrfMiddleware, createMiddleware, createStart } from '@tanstack/react-start'
import { ANALYTICS_ENABLED } from '@/lib/analytics'
import { contentSecurityPolicy } from '@/lib/csp'

/**
 * The Content-Security-Policy of pages rendered on request (only the 404 and old addresses: every
 * real page is prerendered, and scripts/apply-csp.ts gives it hashes instead). The nonce goes to
 * the router (src/router.tsx), which puts it on the inline scripts it writes.
 */
const cspMiddleware = createMiddleware().server(async ({ next }) => {
  const nonce = process.env.TSS_PRERENDERING === 'true' ? undefined : btoa(crypto.randomUUID())
  const result = await next({ context: { nonce } })
  if (nonce)
    result.response.headers.set(
      'content-security-policy',
      contentSecurityPolicy({ scripts: [`nonce-${nonce}`], analytics: ANALYTICS_ENABLED })
    )
  return result
})

// Start's own default; it has to be listed once this file exists
const csrfMiddleware = createCsrfMiddleware({ filter: ctx => ctx.handlerType === 'serverFn' })

export const startInstance = createStart(() => ({
  requestMiddleware: [cspMiddleware, csrfMiddleware],
}))
