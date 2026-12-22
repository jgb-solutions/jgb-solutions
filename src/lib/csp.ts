/**
 * The site's Content-Security-Policy. `scripts` lists the inline scripts a page may run: the
 * hashes of a prerendered page's own scripts (scripts/apply-csp.ts, after the build) or the nonce
 * of a page rendered on request (the 404, src/start.ts).
 *
 * - Everything the pages load comes from our own domain, except the founder's photo on the About
 *   page (public.jgb.solutions, our own file storage) and Cloudflare Web Analytics, which is allowed
 *   only in builds that have its token (src/lib/analytics.ts).
 * - Styles need 'unsafe-inline': React writes `style` attributes, and the phone menu's scroll lock
 *   (Radix) adds a `<style>` tag. It lets no script run.
 * - Fonts allow `data:` because the build inlines the smallest font files into the CSS.
 * - There are no forms (contact is a mailto: or sms: link), so none may be submitted.
 */
export function contentSecurityPolicy({
  scripts,
  analytics,
}: {
  scripts: ReadonlyArray<string>
  analytics: boolean
}) {
  const directives: Record<string, ReadonlyArray<string>> = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      ...scripts.map(source => `'${source}'`),
      ...(analytics ? ['https://static.cloudflareinsights.com'] : []),
    ],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'https://public.jgb.solutions'],
    'font-src': ["'self'", 'data:'],
    'connect-src': ["'self'", ...(analytics ? ['https://cloudflareinsights.com'] : [])],
    'frame-src': ["'none'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'none'"],
    'frame-ancestors': ["'none'"],
  }
  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(' ')}`)
    .join('; ')
}

/** Every inline script the browser would run in a page (JSON-LD is data, not a script). */
export function inlineScripts(html: string) {
  return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(
      ([, attributes]) =>
        !/\ssrc=/i.test(attributes) && !/\stype="application\/(?:ld\+)?json"/i.test(attributes)
    )
    .map(([, , code]) => code)
}
