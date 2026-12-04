/**
 * When each page's content last changed (YYYY-MM-DD), for the sitemap's lastmod. Search engines
 * use it to decide what to recrawl, so bump a date when you change that page's text or layout.
 * Project pages use the `updated` field in their write-up instead.
 */
export const PAGE_UPDATED = {
  '/': '2026-11-11',
  '/services': '2026-10-27',
  '/products': '2026-11-11',
  '/projects': '2026-11-11',
  '/about': '2026-11-01',
  '/privacy': '2026-11-04',
  '/posts': '2026-10-19',
  /** When the French pages were last translated or changed (every French page but projects). */
  fr: '2026-12-04',
} as const satisfies Record<string, string>

/** Service pages (/services/$slug) share one date: their text lives in src/lib/services.ts. */
export const SERVICES_UPDATED = '2026-10-19'
