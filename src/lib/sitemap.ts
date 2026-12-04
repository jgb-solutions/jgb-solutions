import { allFrenchProjects, allPosts } from 'content-collections'
import type { Locale } from '@/lib/i18n'
import { SITE } from '@/lib/constants'
import { FEATURES } from '@/lib/features'
import { LOCALES, localizePath } from '@/lib/i18n'
import { PAGE_UPDATED, SERVICES_UPDATED } from '@/lib/page-dates'
import { publishedProjects } from '@/lib/projects'
import { OFFERED_SERVICES } from '@/lib/services'

export interface SitemapEntry {
  /** The public path, with its language prefix (`/fr/a-propos`). */
  path: string
  /** YYYY-MM-DD */
  lastmod: string
  locale: Locale
  /** The same page without the language prefix (`/about`), shared by its versions. */
  page: string
}

/** The later of two YYYY-MM-DD dates. */
const latest = (a: string, b: string) => (a > b ? a : b)

/**
 * Every public URL, in English and in French, with the date its content last changed (see
 * src/lib/page-dates.ts). A French project page's date is the later of its two write-ups.
 */
export function sitemapEntries(): Array<SitemapEntry> {
  const pages = (['/', '/services', '/products', '/projects', '/about', '/privacy'] as const).map(
    page => ({ page, lastmod: { en: PAGE_UPDATED[page], fr: PAGE_UPDATED.fr } })
  )

  const services = OFFERED_SERVICES.map(service => ({
    page: `/services/${service.slug}`,
    lastmod: { en: SERVICES_UPDATED, fr: latest(SERVICES_UPDATED, PAGE_UPDATED.fr) },
  }))

  const projects = publishedProjects.map(project => {
    const fr = allFrenchProjects.find(p => p.slug === project.slug)
    return {
      page: `/projects/${project.slug}`,
      lastmod: { en: project.updated, fr: latest(project.updated, fr?.updated ?? '') },
    }
  })

  const localized = [...pages, ...services, ...projects].flatMap(({ page, lastmod }) =>
    LOCALES.map(locale => ({
      path: localizePath(page, locale),
      lastmod: lastmod[locale],
      locale,
      page,
    }))
  )

  // The switched-off blog was English only
  const posts: Array<SitemapEntry> = FEATURES.blog
    ? [
        { path: '/posts', lastmod: PAGE_UPDATED['/posts'], locale: 'en', page: '/posts' },
        ...allPosts.map(post => ({
          path: `/posts/${post.slug}`,
          lastmod: post.date,
          locale: 'en' as const,
          page: `/posts/${post.slug}`,
        })),
      ]
    : []

  return [...localized, ...posts]
}

/**
 * The sitemap XML. Every page lists its versions (hreflang en, fr and x-default) so search engines
 * know they're the same page in two languages. A plain function: the sitemap route's GET handler
 * already runs on the server.
 */
export function buildSitemap() {
  const entries = sitemapEntries()
  const versions = (page: string) => entries.filter(entry => entry.page === page)
  const urls = entries
    .map(({ path, lastmod, page }) => {
      const others = versions(page)
      const alternates =
        others.length > 1
          ? [
              ...others.map(
                other =>
                  `    <xhtml:link rel="alternate" hreflang="${other.locale}" href="${SITE.url}${other.path}"/>`
              ),
              `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE.url}${page}"/>`,
            ]
          : []
      return [
        '  <url>',
        `    <loc>${SITE.url}${path}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        ...alternates,
        '  </url>',
      ].join('\n')
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`
}
