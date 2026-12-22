/**
 * Checks the server-rendered HTML of every page in the sitemap for the SEO basics: one h1, a unique
 * title and description, a canonical link, Open Graph and X tags, valid structured data
 * (business on every page, breadcrumbs on inner pages) and alt text on every image. Every page is
 * checked in both languages: its own lang and og:locale, hreflang links to its English, French and
 * x-default versions, and no English sentences left on French pages. Also checks robots.txt and
 * that unknown pages return a real 404, and the Content-Security-Policy headers.
 *
 *   bun scripts/check-seo.ts                         # the live site
 *   bun scripts/check-seo.ts http://localhost:3000   # a local production build (CI does this)
 *
 * Canonical and og:url must point at https://jgb.solutions even when checking another host.
 */
import { localeOfPath, localizePath, routePath } from '../src/lib/locale-paths'

const SITE_URL = 'https://jgb.solutions'
const base = (process.argv[2] ?? SITE_URL).replace(/\/$/, '')

const problems: Array<string> = []
const fail = (page: string, message: string) => problems.push(`${page}: ${message}`)

async function get(path: string) {
  const response = await fetch(`${base}${path}`, { redirect: 'manual' })
  return {
    status: response.status,
    text: await response.text(),
    csp: response.headers.get('content-security-policy') ?? '',
  }
}

const attr = (tag: string, name: string) =>
  new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1]?.replace(/&amp;/g, '&')

function metaContent(html: string, key: 'name' | 'property', value: string) {
  const tags = html.match(/<meta\b[^>]*>/g) ?? []
  return tags.filter(tag => attr(tag, key) === value).map(tag => attr(tag, 'content') ?? '')
}

const isFrench = (path: string) => localeOfPath(path) === 'fr'
const urlOf = (path: string) => (path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`)

/**
 * Words that only English sentences have. Product names and quoted English UI labels are fine on
 * French pages, so a word is only flagged in a run of English: two of these within a few words.
 */
const ENGLISH_RUN =
  /\b(?:the|and|with|your|our|we|you|for|from|that|this|are|is|of|to)\b(?:\s+\S+){0,2}\s+\b(?:the|and|with|your|our|we|you|for|from|that|this|are|is|of|to)\b/i

/** The text a visitor reads (no scripts, styles or tags). */
function visibleText(html: string) {
  return html
    .replace(/<(script|style|template)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
}

function checkPage(
  path: string,
  html: string,
  seen: { titles: Set<string>; descriptions: Set<string> }
) {
  const url = urlOf(path)
  const lang = isFrench(path) ? 'fr' : 'en'

  if (!new RegExp(`<html[^>]*\\blang="${lang}"`).test(html))
    fail(path, `missing <html lang="${lang}">`)

  // Its versions in each language, and x-default (English) for everyone else
  const alternates = new Map(
    (html.match(/<link\b[^>]*rel="alternate"[^>]*>/g) ?? [])
      .filter(tag => attr(tag, 'hreflang'))
      .map(tag => [attr(tag, 'hreflang'), attr(tag, 'href')])
  )
  const page = routePath(path)
  const expected = {
    en: urlOf(page),
    fr: urlOf(localizePath(page, 'fr')),
    'x-default': urlOf(page),
  }
  for (const [hreflang, href] of Object.entries(expected)) {
    if (alternates.get(hreflang) !== href)
      fail(path, `hreflang ${hreflang} should be ${href}, found ${alternates.get(hreflang)}`)
  }
  const ogLocale = metaContent(html, 'property', 'og:locale')
  const wantLocale = lang === 'fr' ? 'fr_CA' : 'en_US'
  if (ogLocale.length !== 1 || ogLocale[0] !== wantLocale)
    fail(path, `og:locale should be ${wantLocale}, found ${JSON.stringify(ogLocale)}`)

  if (lang === 'fr') {
    const text = visibleText(html)
    const english = ENGLISH_RUN.exec(text)
    if (english) {
      const at = english.index
      fail(path, `English text on a French page: "…${text.slice(Math.max(0, at - 40), at + 60)}…"`)
    }
  }

  const h1s = html.match(/<h1\b/g)?.length ?? 0
  if (h1s !== 1) fail(path, `expected one <h1>, found ${h1s}`)

  const titles = [...html.matchAll(/<title>([^<]*)<\/title>/g)].map(match => match[1].trim())
  if (titles.length !== 1 || !titles[0])
    fail(path, `expected one non-empty <title>, found ${titles.length}`)
  else if (seen.titles.has(titles[0])) fail(path, `title is used by another page: "${titles[0]}"`)
  else seen.titles.add(titles[0])

  const descriptions = metaContent(html, 'name', 'description')
  if (descriptions.length !== 1 || descriptions[0].length < 50)
    fail(path, 'expected one meta description of at least 50 characters')
  else if (seen.descriptions.has(descriptions[0])) fail(path, 'description is used by another page')
  else seen.descriptions.add(descriptions[0])

  const canonicals = (html.match(/<link\b[^>]*rel="canonical"[^>]*>/g) ?? []).map(tag =>
    attr(tag, 'href')
  )
  if (canonicals.length !== 1 || canonicals[0] !== url)
    fail(path, `canonical should be ${url}, found ${JSON.stringify(canonicals)}`)

  for (const property of ['og:title', 'og:description', 'og:image', 'og:type']) {
    if (metaContent(html, 'property', property).length !== 1) fail(path, `expected one ${property}`)
  }
  const ogUrl = metaContent(html, 'property', 'og:url')
  if (ogUrl.length !== 1 || ogUrl[0] !== url) fail(path, `og:url should be ${url}`)
  for (const name of ['twitter:card', 'twitter:site', 'twitter:title', 'twitter:image']) {
    if (metaContent(html, 'name', name).length !== 1) fail(path, `expected one ${name}`)
  }

  const types = new Set<string>()
  for (const match of html.matchAll(
    /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g
  )) {
    try {
      const data = JSON.parse(match[1]) as Record<string, unknown>
      if (data['@context'] !== 'https://schema.org') fail(path, 'structured data without @context')
      if (typeof data['@type'] === 'string') types.add(data['@type'])
    } catch {
      fail(path, 'structured data is not valid JSON')
    }
  }
  if (!types.has('ProfessionalService')) fail(path, 'missing the business structured data')
  if (routePath(path) !== '/' && !types.has('BreadcrumbList')) fail(path, 'missing breadcrumbs')

  for (const tag of html.match(/<img\b[^>]*>/g) ?? []) {
    if (attr(tag, 'alt') === undefined) fail(path, `image without alt: ${tag.slice(0, 80)}`)
  }
}

async function main() {
  const robots = await get('/robots.txt')
  if (robots.status !== 200 || !robots.text.includes(`Sitemap: ${SITE_URL}/sitemap.xml`))
    fail('/robots.txt', 'missing or has no Sitemap line')

  const sitemap = await get('/sitemap.xml')
  const entries = [
    ...sitemap.text.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g),
  ]
  if (sitemap.status !== 200 || entries.length === 0) fail('/sitemap.xml', 'missing or empty')
  const urlCount = sitemap.text.match(/<url>/g)?.length ?? 0
  if (urlCount !== entries.length) fail('/sitemap.xml', 'every <url> needs a <loc> and a <lastmod>')

  const seen = { titles: new Set<string>(), descriptions: new Set<string>() }
  for (const [, loc, lastmod] of entries) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) fail(loc, `bad lastmod "${lastmod}"`)
    if (!loc.startsWith(SITE_URL)) {
      fail(loc, `sitemap URL is not on ${SITE_URL}`)
      continue
    }
    const path = loc.slice(SITE_URL.length) || '/'
    const page = await get(path)
    if (page.status !== 200) fail(path, `returned ${page.status}`)
    else checkPage(path, page.text, seen)
    // Vercel's edge sends the pages' policy, so only the live site can be checked for it here
    // (`bun run csp:check` checks the build)
    if (base === SITE_URL && !page.csp.includes("'sha256-"))
      fail(path, 'no Content-Security-Policy with script hashes')
  }

  for (const path of ['/this-page-does-not-exist', '/fr/this-page-does-not-exist']) {
    const missing = await get(path)
    if (missing.status !== 404) fail(path, `should return 404, got ${missing.status}`)
    const nonce = /'nonce-([^']+)'/.exec(missing.csp)?.[1]
    if (!nonce || !missing.text.includes(`nonce="${nonce}"`))
      fail(path, 'no Content-Security-Policy nonce matching its scripts')
  }
  if (!entries.some(([, loc]) => loc === `${SITE_URL}/fr`))
    fail('/sitemap.xml', 'the French pages are missing')

  // English slugs under /fr move for good to the French address (route rules, see locale-paths.ts)
  for (const [from, to] of [
    ['/fr/about', '/fr/a-propos'],
    ['/fr/projects/musivo', '/fr/realisations/musivo'],
    ['/fr/services/shopify', '/fr/services/boutiques-shopify'],
  ]) {
    const response = await fetch(`${base}${from}`, { redirect: 'manual' })
    const location = response.headers.get('location') ?? ''
    const target = new URL(location, `${base}/`)
    if (response.status !== 301 || target.origin !== new URL(base).origin || target.pathname !== to)
      fail(from, `should 301 to ${to} on this site, got ${response.status} ${location}`)
  }
  // ...and nothing under /fr redirects off the site
  for (const from of ['/fr//evil.example', '/fr/%5Cevil.example', '/fr/projects//evil.example']) {
    const response = await fetch(`${base}${from}`, { redirect: 'manual' })
    const location = response.headers.get('location')
    if (location !== null && new URL(location, `${base}/`).origin !== new URL(base).origin)
      fail(from, `redirects off the site to ${location}`)
  }

  /* eslint-disable no-console -- command-line report */
  if (problems.length > 0) {
    console.error(`SEO check failed on ${base}:\n${problems.map(p => `  - ${p}`).join('\n')}`)
    process.exit(1)
  }
  console.info(`SEO check passed: ${entries.length} pages on ${base}`)
  /* eslint-enable no-console */
}

await main()

export {}
