/**
 * The site in two languages (owner's request, 2026-12-04): English at /, French under /fr.
 *
 * Routes are defined once, without the language. The router's URL rewrite (src/router.tsx) strips
 * /fr from the address on the way in and adds it back to every link on the way out, so pages and
 * links never mention the language; they read it with `useLocale()` (components) or
 * `match.context.locale` (head functions), set by the root route from the address.
 *
 * Text lives next to what uses it, written with `defineCopy({ en, fr })`: TypeScript refuses a
 * French block with a key missing or extra, and src/lib/i18n.test.ts checks every dictionary again
 * at runtime (empty strings, leftover typography).
 */
import { useRouterState } from '@tanstack/react-router'
import { createContext, useContext } from 'react'
import { frenchTypography } from '@/lib/i18n-typography'

export const LOCALES = ['en', 'fr'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'

/** Open Graph locales: Canadian French, the business being in Québec. */
export const OG_LOCALE: Record<Locale, string> = { en: 'en_US', fr: 'fr_CA' }

/** The language a public path is in: /fr and /fr/… are French, everything else English. */
export function localeOfPath(path: string): Locale {
  return /^\/fr(?:[/?#]|$)/.test(path) ? 'fr' : 'en'
}

/** A public path without its language prefix (`/fr/about` → `/about`, `/fr` → `/`). */
export function stripLocale(path: string): string {
  if (localeOfPath(path) === 'en') return path
  const rest = path.slice(3)
  return rest.startsWith('/') ? rest : `/${rest}`
}

/** A page's public path in a language (`/about`, 'fr' → `/fr/about`; `/`, 'fr' → `/fr`). */
export function localizePath(path: string, locale: Locale): string {
  const bare = stripLocale(path)
  if (locale === 'en') return bare
  return bare === '/' ? '/fr' : `/fr${bare}`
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
      url.pathname = stripLocale(url.pathname)
      return url
    },
    output: ({ url }: { url: URL }) => {
      url.pathname = localizePath(url.pathname, locale)
      return url
    },
  }
}

/** The language of the address being shown, read from the router (the root route uses it). */
export function useRouteLocale(): Locale {
  return useRouterState({ select: state => localeOfPath(state.location.publicHref) })
}

/** The page's language, provided by the root route; English outside it (component tests). */
export const LocaleContext = createContext<Locale>(DEFAULT_LOCALE)

/** The language of the page being shown. */
export function useLocale(): Locale {
  return useContext(LocaleContext)
}

/** Where the visitor's choice of language is remembered (the switcher sets it; nothing redirects). */
export const LOCALE_STORAGE_KEY = 'jgb-locale'

export { frenchTypography } from '@/lib/i18n-typography'

// ---------------------------------------------------------------------------------------------
// Dictionaries
// ---------------------------------------------------------------------------------------------

/** The shape a French block must have: the English one's keys, with any text in them. */
export type Translation<T> = T extends string
  ? string
  : T extends (...args: infer A) => string
    ? (...args: A) => string
    : T extends ReadonlyArray<infer U>
      ? ReadonlyArray<Translation<U>>
      : T extends object
        ? { [K in keyof T]: Translation<T[K]> }
        : T

function typeset<T>(value: T): T {
  if (typeof value === 'string') return frenchTypography(value) as T
  if (typeof value === 'function') {
    const fn = value as (...args: Array<unknown>) => string
    const wrapped = (...args: Array<unknown>) => frenchTypography(fn(...args))
    // Keep the number of parameters, which the dictionary test compares with English
    Object.defineProperty(wrapped, 'length', { value: fn.length })
    return wrapped as T
  }
  if (Array.isArray(value)) return value.map(typeset) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, typeset(item)])) as T
  }
  return value
}

/** French text given as data (strings, lists, objects) with French spacing applied throughout. */
export function frenchText<T>(value: T): T {
  return typeset(value)
}

/** Every dictionary, for the test that checks them all. */
export const DICTIONARIES: Array<{ en: unknown; fr: unknown }> = []

/**
 * One piece of the site's text in both languages. The French block must have exactly the English
 * one's keys; its strings get French spacing (frenchTypography).
 */
export function defineCopy<T extends object>(copy: {
  en: T
  fr: Translation<T>
}): Record<Locale, T> {
  const result = { en: copy.en, fr: typeset(copy.fr) as T }
  DICTIONARIES.push(result)
  return result
}

/** The text of a dictionary in the page's language. */
export function useCopy<T>(copy: Record<Locale, T>): T {
  return copy[useLocale()]
}

/** A number written the way the language writes it (1 000 in French, 1,000 in English). */
export function formatNumber(value: number, locale: Locale) {
  return new Intl.NumberFormat(locale === 'fr' ? 'fr-CA' : 'en-US').format(value)
}

/** A date written in full (4 November 2026 → "November 4, 2026" / "4 novembre 2026"). */
export function formatDate(isoDate: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-CA' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${isoDate}T00:00:00Z`))
}
