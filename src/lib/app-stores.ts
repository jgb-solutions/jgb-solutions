import feed from '../../public/products.json'
import type { Locale } from '@/lib/i18n'

/**
 * A product's mobile app store pages, read from public/products.json (`app.googlePlay`,
 * `app.appStore`). Both stay null until the app is live in that store (the owner's rule: no store
 * links before then), and nothing about the app shows on the site until one is filled in.
 */
export interface StoreLinks {
  googlePlay: string | null
  appStore: string | null
}

export type Platform = 'Web' | 'Android' | 'iOS'

/** The part of the feed this reads, so tests can pass their own. */
export interface StoreFeed {
  products: ReadonlyArray<{
    id: string
    category?: string
    app?: { googlePlay: string | null; appStore: string | null } | null
  }>
}

const PLAY_PREFIX = 'https://play.google.com/store/apps/details?id='
const APP_STORE_PREFIX = 'https://apps.apple.com/'

const NO_STORES: StoreLinks = { googlePlay: null, appStore: null }

export function storeLinksIn(source: StoreFeed, slug: string): StoreLinks {
  const app = source.products.find(product => product.id === slug)?.app
  if (!app) return NO_STORES
  return {
    googlePlay: app.googlePlay?.startsWith(PLAY_PREFIX) ? app.googlePlay : null,
    appStore: app.appStore?.startsWith(APP_STORE_PREFIX) ? app.appStore : null,
  }
}

/** This site's store links for a product (empty for client work). */
export const storeLinks = (slug: string) => storeLinksIn(feed, slug)

export const hasStoreLink = (links: StoreLinks) => Boolean(links.googlePlay || links.appStore)

/**
 * Where a product runs: the web (every product), plus Android and iOS once their store links are in.
 * Empty when there's no app yet, so web-only products show no chips.
 */
export function platforms(links: StoreLinks): Array<Platform> {
  if (!hasStoreLink(links)) return []
  return [
    'Web',
    ...(links.googlePlay ? (['Android'] as const) : []),
    ...(links.appStore ? (['iOS'] as const) : []),
  ]
}

/** schema.org applicationCategory for a product's app, from its footer category in the feed. */
const APP_CATEGORIES: Record<string, string> = {
  Tools: 'UtilitiesApplication',
  Entertainment: 'EntertainmentApplication',
  Reference: 'ReferenceApplication',
  Games: 'GameApplication',
  Podcasts: 'MultimediaApplication',
  Music: 'MultimediaApplication',
}

export function appCategoryIn(source: StoreFeed, slug: string) {
  const category = source.products.find(product => product.id === slug)?.category ?? ''
  return APP_CATEGORIES[category] ?? 'LifestyleApplication'
}

export const appCategory = (slug: string) => appCategoryIn(feed, slug)

/** The part of the feed's `apps` list this reads, so tests can pass their own. */
export interface AppsFeed {
  apps?: ReadonlyArray<{
    id: string
    product: string
    name: string
    tagline: string
    taglines?: Partial<Record<string, string>>
    icon: string
    stores: ReadonlyArray<{ store: string; url: string }>
  }>
}

/** One of our mobile apps that is live on Google Play, ready to show. */
export interface PlayApp {
  id: string
  /** The id of its web product, which is also the slug of its project page. */
  product: string
  name: string
  tagline: string
  /** The icon's path on this site (the feed holds a full jgb.solutions address). */
  icon: string
  googlePlay: string
}

/** Where we list all our apps on Google Play. */
export const PLAY_DEVELOPER_URL = 'https://play.google.com/store/apps/developer?id=JGB+Solutions'

/**
 * Our apps that are live on Google Play, in the feed's order, with the tagline in the page's language
 * (English when the feed has none). A sixth app appears here as soon as it is in the feed.
 */
export function playAppsIn(source: AppsFeed, locale: Locale): Array<PlayApp> {
  return (source.apps ?? []).flatMap(app => {
    const url = app.stores.find(entry => entry.store === 'googlePlay')?.url
    if (!url?.startsWith(PLAY_PREFIX)) return []
    return [
      {
        id: app.id,
        product: app.product,
        name: app.name,
        tagline: app.taglines?.[locale] ?? app.tagline,
        icon: new URL(app.icon).pathname,
        googlePlay: url,
      },
    ]
  })
}

export const playApps = (locale: Locale) => playAppsIn(feed, locale)

/** Google's official "Get it on Google Play" badge in the page's language (English for any other). */
export function playBadge(locale: Locale): { src: string; width: number; height: number } {
  return locale === 'fr'
    ? { src: '/assets/images/badges/google-play-fr.png', width: 646, height: 250 }
    : { src: '/assets/images/badges/google-play.png', width: 564, height: 168 }
}
