/**
 * Gives every prerendered page its Content-Security-Policy header, after the build (`bun run
 * build`). Each page's inline scripts are hashed and the policy is added to Vercel's routes in
 * .vercel/output/config.json, so the pages stay static: the CDN sends the header, no code runs.
 *
 *   bun scripts/apply-csp.ts          # write the headers
 *   bun scripts/apply-csp.ts --check  # fail if a built page has no policy, or a wrong one (CI)
 */
import { contentSecurityPolicy, inlineScripts } from '../src/lib/csp'

type Route = { src?: string; headers?: Record<string, string>; [key: string]: unknown }

const OUTPUT = '.vercel/output'
const HEADER = 'content-security-policy'
const config = Bun.file(`${OUTPUT}/config.json`)

/** /about answers at /about, /about/ and /about/index.html. */
function pagePattern(file: string) {
  const path = file.replace(/\/?index\.html$/, '')
  const escaped = path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return path === '' ? '^/(?:index\\.html)?$' : `^/${escaped}(?:/(?:index\\.html)?)?$`
}

const hash = (code: string) =>
  `sha256-${new Bun.CryptoHasher('sha256').update(code).digest('base64')}`

/** Images a page shows from another domain than the policy allows. */
function blockedImages(html: string, policy: string) {
  const origins = [...html.matchAll(/<img\b[^>]*?\ssrc="(https?:\/\/[^/"]+)/g)].map(
    match => match[1]
  )
  return origins.filter(origin => !policy.includes(origin))
}

async function pageRoutes(): Promise<Array<Route>> {
  const files = await Array.fromAsync(new Bun.Glob('**/*.html').scan(`${OUTPUT}/static`))
  return Promise.all(
    files.sort().map(async file => {
      const html = await Bun.file(`${OUTPUT}/static/${file}`).text()
      const policy = contentSecurityPolicy({
        scripts: [...new Set(inlineScripts(html).map(hash))],
        analytics: Boolean(process.env.VITE_CF_ANALYTICS_TOKEN),
      })
      const blocked = blockedImages(html, policy)
      if (blocked.length > 0)
        throw new Error(`${file}: add ${blocked.join(', ')} to img-src in src/lib/csp.ts`)
      return { src: pagePattern(file), headers: { [HEADER]: policy }, continue: true }
    })
  )
}

/* eslint-disable no-console -- command-line report */
// The Bun build (BUILD_TARGET=bun, for CI's SEO check) has no Vercel output
if (process.env.BUILD_TARGET !== 'bun') {
  const { routes, ...rest }: { routes: Array<Route> } = await config.json()
  const pages = await pageRoutes()
  if (pages.length === 0) throw new Error(`No prerendered pages in ${OUTPUT}/static`)

  if (process.argv.includes('--check')) {
    const fileSystem = routes.findIndex(route => route.handle === 'filesystem')
    const active = routes.slice(0, fileSystem).map(route => JSON.stringify(route))
    const missing = pages.filter(page => !active.includes(JSON.stringify(page)))
    if (missing.length > 0) {
      console.error(`Wrong or no ${HEADER} for: ${missing.map(page => page.src).join(', ')}`)
      process.exit(1)
    }
    console.info(`CSP check passed: ${pages.length} pages`)
  } else {
    const others = routes.filter(route => !route.headers?.[HEADER])
    await Bun.write(config, JSON.stringify({ ...rest, routes: [...pages, ...others] }, null, 2))
    console.info(`CSP added to ${pages.length} pages`)
  }
}
/* eslint-enable no-console */
