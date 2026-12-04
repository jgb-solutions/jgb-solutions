/**
 * Page addresses in each language (no React here, so scripts can use it too).
 *
 * English pages are at /, French pages under /fr with French slugs (the owner's choice,
 * 2026-12-04): /about is /fr/a-propos, /projects/musivo is /fr/realisations/musivo. Routes are
 * defined once, with their English paths; the router's URL rewrite (`localeRewrite()`) turns a
 * French address into the English path on the way in and back into French on every link out.
 *
 * The slugs below are the one table of French addresses: the switcher, canonical and hreflang
 * links, the sitemap and the share links all read it. src/lib/i18n.test.ts fails when a route or a
 * service has no French slug. Project slugs are names and stay the same in both languages.
 */
import type { FileRoutesByTo } from '@/routeTree.gen'
import type { OfferedServiceSlug } from '@/lib/services'

export const LOCALES = ['en', 'fr'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'

/** A route's first path segment (`/projects/$slug` → `projects`). */
type FirstSegment<TPath> = TPath extends `/${infer S}/${string}`
  ? S
  : TPath extends `/${infer S}`
    ? S
    : never

/** Sections of the site that need a French slug: every route but home, the blog and the sitemap. */
type Section = Exclude<FirstSegment<keyof FileRoutesByTo>, '' | 'posts' | 'sitemap.xml'>

/**
 * Top-level sections: English segment → French segment (lowercase, no accents). Typed from the
 * route tree, so a new route without a French slug doesn't compile.
 */
export const FRENCH_SECTIONS = {
  services: 'services',
  products: 'produits',
  projects: 'realisations',
  about: 'a-propos',
  privacy: 'confidentialite',
} as const satisfies Record<Section, string>

/** Service pages (/services/<slug>): English slug → French slug. */
export const FRENCH_SERVICE_SLUGS = {
  websites: 'sites-web',
  'mobile-apps': 'applications-mobiles',
  'social-media': 'reseaux-sociaux',
  shopify: 'boutiques-shopify',
} as const satisfies Record<OfferedServiceSlug, string>

const invert = (table: Record<string, string>) =>
  Object.fromEntries(Object.entries(table).map(([en, fr]) => [fr, en]))
const ENGLISH_SECTIONS: Record<string, string> = invert(FRENCH_SECTIONS)
const ENGLISH_SERVICE_SLUGS: Record<string, string> = invert(FRENCH_SERVICE_SLUGS)

/** Splits `/a/b?x=1#y` into its path and the rest (`?x=1#y`). */
function splitPath(path: string): [string, string] {
  const at = path.search(/[?#]/)
  return at === -1 ? [path, ''] : [path.slice(0, at), path.slice(at)]
}

/**
 * One leading slash, always: `//example.com` would otherwise read as another site, so a path
 * built from the address can never send anyone off jgb.solutions.
 */
const oneSlash = (path: string) => `/${path.replace(/^[/\\]+/, '')}`

/** The language a public path is in: /fr and /fr/… are French, everything else English. */
export function localeOfPath(path: string): Locale {
  return /^\/fr(?:[/?#]|$)/.test(path) ? 'fr' : 'en'
}

/**
 * The route path behind a public address (`/fr/a-propos` → `/about`). English slugs under /fr
 * are understood too (`/fr/about` → `/about`), so the root route can send them to the French
 * address with a 301.
 */
export function routePath(publicPath: string): string {
  const [path, rest] = splitPath(oneSlash(publicPath))
  if (localeOfPath(path) === 'en') return `${path}${rest}`
  const segments = path.slice(3).split('/').filter(Boolean)
  const [section, slug, ...more] = segments
  if (section === undefined) return `/${rest}`
  const english = ENGLISH_SECTIONS[section] ?? section
  const englishSlug =
    english === 'services' && slug !== undefined ? (ENGLISH_SERVICE_SLUGS[slug] ?? slug) : slug
  const parts = [english, englishSlug, ...more].filter(part => part !== undefined)
  return `/${parts.join('/')}${rest}`
}

/** A page's public address in a language (`/about`, 'fr' → `/fr/a-propos`; `/`, 'fr' → `/fr`). */
export function localizePath(path: string, locale: Locale): string {
  const [bare, rest] = splitPath(routePath(path))
  if (locale === 'en') return `${bare}${rest}`
  const [section, slug, ...more] = bare.split('/').filter(Boolean)
  if (section === undefined) return `/fr${rest}`
  const french =
    section in FRENCH_SECTIONS ? FRENCH_SECTIONS[section as keyof typeof FRENCH_SECTIONS] : section
  const frenchSlug =
    section === 'services' && slug !== undefined && slug in FRENCH_SERVICE_SLUGS
      ? FRENCH_SERVICE_SLUGS[slug as keyof typeof FRENCH_SERVICE_SLUGS]
      : slug
  const parts = [french, frenchSlug, ...more].filter(part => part !== undefined)
  return `/fr/${parts.join('/')}${rest}`
}

/**
 * Where a French request path should be sent with a 301, or `undefined` when it's already the
 * French address (or not French). The target always starts with `/fr`, so it stays on the site.
 */
export function frenchRedirect(requestPath: string): string | undefined {
  if (localeOfPath(requestPath) !== 'fr') return undefined
  let path: string
  try {
    path = decodeURI(requestPath)
  } catch {
    return undefined
  }
  const french = localizePath(path.length > 3 ? path.replace(/\/+$/, '') : path, 'fr')
  return french === path ? undefined : encodeURI(french)
}

/**
 * The router's URL rewrite (see the top of this file). The language seen on the way in is kept so
 * links on the page come out in the same language; each router (one per request on the server,
 * one per tab in the browser) has its own.
 */
export function localeRewrite() {
  let locale: Locale = DEFAULT_LOCALE
  return {
    input: ({ url }: { url: URL }) => {
      locale = localeOfPath(url.pathname)
      url.pathname = routePath(url.pathname)
      return url
    },
    output: ({ url }: { url: URL }) => {
      url.pathname = localizePath(url.pathname, locale)
      return url
    },
  }
}
