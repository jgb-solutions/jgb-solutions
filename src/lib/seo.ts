/**
 * SEO Helper Functions for TanStack Start
 * Based on: https://tanstack.com/start/latest/docs/framework/react/guide/seo
 */

import { OG_IMAGE, SEO, SITE, SOCIAL, X_ACCOUNT } from './constants'
import { LOCALES, OG_LOCALE, defineCopy, localizePath } from './i18n'
import { offeredServices } from './services'
import { shareImagePath } from './share'
import type { PlayApp, StoreLinks } from './app-stores'
import type { Locale } from './i18n'
import type { Service } from './services'

const copy = defineCopy({
  en: {
    home: 'Home',
    description: SEO.description,
    imageAlt: OG_IMAGE.alt,
    included: (service: string) => `${service}: what's included`,
    browser: 'A modern web browser',
    gamePlatform: 'Web browser',
  },
  fr: {
    home: 'Accueil',
    description:
      'JGB Solutions conçoit et réalise des sites web, des boutiques en ligne Shopify, des applications mobiles et la gestion des réseaux sociaux pour les entreprises, et crée ses propres applications et sites médias. Établie à Laval, au Québec.',
    imageAlt: 'JGB Solutions : sites web, applications et réseaux sociaux pour votre entreprise',
    included: (service: string) => `${service} : ce qui est inclus`,
    browser: 'Un navigateur web récent',
    gamePlatform: 'Navigateur web',
  },
})

/** A page's full URL in a language (`/about`, 'fr' → https://jgb.solutions/fr/about). */
export function pageUrl(path: string, locale: Locale) {
  return `${SITE.url}${localizePath(path, locale)}`
}

export interface SEOConfig {
  title?: string
  description?: string
  image?: string
  type?: 'website' | 'article'
  author?: string
  publishedTime?: string
  section?: string
  keywords?: Array<string>
  /** Page path without the language (`/about`), for og:url. */
  path?: string
  /** The page's language (default English). */
  locale?: Locale
}

/**
 * Generate SEO meta tags with sensible defaults and automatic fallbacks
 */
export function createSEOMeta(config: SEOConfig = {}) {
  const {
    locale = 'en',
    title = SEO.defaultTitle,
    description = copy[locale].description,
    image: rawImage,
    type = 'website',
    author: rawAuthor,
    publishedTime,
    section,
    keywords,
    path,
  } = config

  // The share image: the one given, else the page's own 1200×630 card (scripts/generate-share-images.ts,
  // picked by path), else the brand image. A path starting with / gets the site URL in front.
  const imagePath = rawImage ?? (path !== undefined ? shareImagePath(path, locale) : undefined)
  let image: string = OG_IMAGE.url
  if (imagePath) {
    image = imagePath.startsWith('/') ? `${SITE.url}${imagePath}` : imagePath
  }

  // Smart author handling: use provided author, or fallback to site author
  const author = rawAuthor || SITE.author

  const meta: Array<{ title?: string; name?: string; property?: string; content?: string }> = [
    { title },
    { name: 'description', content: description },
  ]

  // Keywords
  if (keywords && keywords.length > 0) {
    meta.push({ name: 'keywords', content: keywords.join(', ') })
  }

  // Open Graph
  meta.push(
    { property: 'og:type', content: type },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:image', content: image },
    { property: 'og:image:width', content: OG_IMAGE.width.toString() },
    { property: 'og:image:height', content: OG_IMAGE.height.toString() },
    {
      property: 'og:image:alt',
      content: imagePath && !imagePath.endsWith('og-image.png') ? title : copy[locale].imageAlt,
    },
    { property: 'og:locale', content: OG_LOCALE[locale] },
    ...LOCALES.filter(other => other !== locale).map(other => ({
      property: 'og:locale:alternate',
      content: OG_LOCALE[other],
    }))
  )
  if (path !== undefined) {
    meta.push({ property: 'og:url', content: pageUrl(path, locale) })
  }

  // Article-specific OG tags
  if (type === 'article') {
    meta.push({ property: 'article:author', content: author })
    if (publishedTime) {
      meta.push({ property: 'article:published_time', content: publishedTime })
    }
    if (section) {
      meta.push({ property: 'article:section', content: section })
    }
  }

  // Twitter Card
  meta.push(
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:site', content: X_ACCOUNT.handle },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image }
  )

  return meta
}

/**
 * The page's canonical link (itself, in its own language) and its alternates: one per language,
 * plus x-default (English) for visitors in any other language.
 */
export function createCanonicalLink(path: string, locale: Locale = 'en') {
  return [
    { rel: 'canonical', href: pageUrl(path, locale) },
    ...LOCALES.map(other => ({ rel: 'alternate', hrefLang: other, href: pageUrl(path, other) })),
    { rel: 'alternate', hrefLang: 'x-default', href: pageUrl(path, 'en') },
  ]
}

/** schema.org data as a script tag for a route's head(). */
type JsonLd = Record<string, unknown>

export function jsonLdScript(data: JsonLd) {
  return {
    type: 'application/ld+json',
    // "<" escaped so a value can never close the script tag
    children: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(
      /</g,
      '\\u003c'
    ),
  }
}

export interface Breadcrumb {
  name: string
  path: string
}

/** BreadcrumbList, starting at Home; the last crumb is the current page. */
export function breadcrumbJsonLd(crumbs: Array<Breadcrumb>, locale: Locale = 'en'): JsonLd {
  const trail = [{ name: copy[locale].home, path: '/' }, ...crumbs]
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.path === '/' && locale === 'en' ? SITE.url : pageUrl(crumb.path, locale),
    })),
  }
}

/** A reference to the business described by the root route's structured data. */
export const ORGANIZATION_REF = { '@id': `${SITE.url}/#organization` } as const

/**
 * Complete SEO configuration for a route: meta tags, canonical link and structured data
 * (breadcrumbs for inner pages, plus any page-specific schema.org entries).
 */
export function createPageSEO(
  config: SEOConfig & { path: string; breadcrumbs?: Array<Breadcrumb>; jsonLd?: Array<JsonLd> }
) {
  const { breadcrumbs, jsonLd = [], ...seo } = config
  const data = breadcrumbs ? [breadcrumbJsonLd(breadcrumbs, seo.locale), ...jsonLd] : jsonLd
  return {
    meta: createSEOMeta(seo),
    links: createCanonicalLink(seo.path, seo.locale),
    ...(data.length > 0 ? { scripts: data.map(jsonLdScript) } : {}),
  }
}

/** The home page as a WebSite published by the business. */
export function websiteJsonLd(locale: Locale = 'en'): JsonLd {
  return {
    '@type': 'WebSite',
    '@id': `${SITE.url}/#website`,
    name: SITE.name,
    url: pageUrl('/', locale),
    inLanguage: locale,
    publisher: ORGANIZATION_REF,
  }
}

/** One of the services we sell. */
export function serviceJsonLd(service: Service, locale: Locale = 'en'): JsonLd {
  return {
    '@type': 'Service',
    name: service.title,
    serviceType: service.title,
    description: service.description,
    url: pageUrl(`/services/${service.slug}`, locale),
    inLanguage: locale,
    provider: ORGANIZATION_REF,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: copy[locale].included(service.title),
      itemListElement: service.offerings.map(offering => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: offering },
      })),
    },
  }
}

/** FAQPage structured data for a list of questions and answers. */
export function faqJsonLd(faq: Array<{ question: string; answer: string }>): JsonLd {
  return {
    '@type': 'FAQPage',
    mainEntity: faq.map(item => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}

/** schema.org type for each kind of product in public/products.json. */
const PRODUCT_TYPES = {
  'web-app': 'WebApplication',
  game: 'VideoGame',
  media: 'WebSite',
} as const

export type ProductKind = keyof typeof PRODUCT_TYPES

interface ProjectForJsonLd {
  slug: string
  title: string
  description: string
  image: string
  url?: string
  year?: string
}

/** One of our own products: a web app, a game or a media site. */
export function productJsonLd(
  project: ProjectForJsonLd,
  kind: ProductKind,
  locale: Locale = 'en'
): JsonLd {
  const type = PRODUCT_TYPES[kind]
  return {
    '@type': type,
    name: project.title,
    description: project.description,
    image: `${SITE.url}${project.image}`,
    url: project.url ?? pageUrl(`/projects/${project.slug}`, locale),
    // Free web apps and games that run in any browser
    ...(type === 'WebApplication' ? { browserRequirements: copy[locale].browser } : {}),
    ...(type === 'VideoGame'
      ? { gamePlatform: copy[locale].gamePlatform, applicationCategory: 'GameApplication' }
      : {}),
    isAccessibleForFree: true,
    publisher: ORGANIZATION_REF,
  }
}

/**
 * A product's mobile app, one entry per store it's live in (schema.org MobileApplication), with the
 * store page as its URL. Empty until the feed has a store link.
 */
export function mobileAppJsonLd(
  project: ProjectForJsonLd,
  links: StoreLinks,
  applicationCategory: string
): Array<JsonLd> {
  const stores = [
    ...(links.googlePlay ? [{ operatingSystem: 'Android', url: links.googlePlay }] : []),
    ...(links.appStore ? [{ operatingSystem: 'iOS', url: links.appStore }] : []),
  ]
  return stores.map(({ operatingSystem, url }) => ({
    '@type': 'MobileApplication',
    name: project.title,
    description: project.description,
    image: `${SITE.url}${project.image}`,
    operatingSystem,
    applicationCategory,
    url,
    installUrl: url,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: ORGANIZATION_REF,
  }))
}

/** Our Google Play apps as a list of MobileApplication entries, for the home page. */
export function playAppsJsonLd(
  apps: Array<PlayApp>,
  categoryOf: (product: string) => string
): JsonLd {
  return {
    '@type': 'ItemList',
    name: SITE.name,
    itemListElement: apps.map((app, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'MobileApplication',
        name: app.name,
        description: app.tagline,
        image: `${SITE.url}${app.icon}`,
        operatingSystem: 'Android',
        applicationCategory: categoryOf(app.product),
        url: app.googlePlay,
        installUrl: app.googlePlay,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: ORGANIZATION_REF,
      },
    })),
  }
}

/** Client work: the site we made, credited to the business. */
export function clientProjectJsonLd(
  project: ProjectForJsonLd & { client?: string },
  locale: Locale = 'en'
): JsonLd {
  return {
    '@type': 'CreativeWork',
    name: project.title,
    description: project.description,
    image: `${SITE.url}${project.image}`,
    url: pageUrl(`/projects/${project.slug}`, locale),
    inLanguage: locale,
    ...(project.url ? { sameAs: project.url } : {}),
    ...(project.year ? { dateCreated: project.year } : {}),
    creator: ORGANIZATION_REF,
    ...(project.client
      ? { sourceOrganization: { '@type': 'Organization', name: project.client } }
      : {}),
  }
}

/**
 * Structured data describing the business (schema.org ProfessionalService), added to every page by
 * the root route so search engines know jgb.solutions is a company, not a person.
 */
export function createOrganizationJsonLd(locale: Locale = 'en') {
  return jsonLdScript({
    '@type': 'ProfessionalService',
    '@id': `${SITE.url}/#organization`,
    name: SITE.name,
    url: SITE.url,
    logo: `${SITE.url}/logo.png`,
    image: OG_IMAGE.url,
    description: copy[locale].description,
    availableLanguage: ['en', 'fr'],
    email: SITE.email,
    telephone: SITE.phone.replace(/\s/g, ''),
    sameAs: [SOCIAL.linkedin, X_ACCOUNT.url],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Laval',
      addressRegion: 'QC',
      addressCountry: 'CA',
    },
    makesOffer: offeredServices(locale).map(service => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: service.title,
        description: service.shortDescription,
        url: pageUrl(`/services/${service.slug}`, locale),
      },
    })),
  })
}
