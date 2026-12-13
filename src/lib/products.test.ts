import { existsSync } from 'node:fs'
import { describe, expect, it } from 'bun:test'
import { z } from 'zod'
import feed from '../../public/products.json'
import { overviewOf } from '@/lib/overview'
import { FEATURED_PRODUCT } from '@/lib/products'

describe('overviewOf', () => {
  it('returns the first paragraph of the project overview', () => {
    const content =
      '## Project Overview\n\nFirst **paragraph** here.\n\nSecond one.\n\n## The Challenge\n\nMore.'
    expect(overviewOf({ content, description: 'Fallback.' })).toBe('First paragraph here.')
  })

  it('falls back to the description', () => {
    expect(overviewOf({ content: '## Something else\n\nText.', description: 'Fallback.' })).toBe(
      'Fallback.'
    )
    expect(overviewOf({ description: 'Fallback.' })).toBe('Fallback.')
  })
})

/** The shape every product reads from https://jgb.solutions/products.json (version 1). */
/** An official store badge, hosted here, for product footers to show next to a store link. */
const storeBadge = z.strictObject({
  image: z.url({ protocol: /^https$/ }).startsWith('https://jgb.solutions/assets/images/badges/'),
  alt: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
})

/** A tagline fits one line on a phone (docs/PRODUCTS-FEED.md): about 30 characters, no final period. */
const oneLine = z
  .string()
  .min(1)
  .max(32)
  .refine(text => !text.endsWith('.'), 'no final period')

const productsFeed = z.object({
  version: z.literal(1),
  /** Added 2026-11-22 (optional, so older readers ignore it): the official store badges. */
  badges: z.strictObject({ googlePlay: storeBadge, appStore: storeBadge }).optional(),
  /**
   * Added 2026-12-04 (optional, so older readers ignore it): each footer column's name in the other
   * languages every app speaks, keyed by the English `category`. Readers fall back to the English name.
   */
  categories: z
    .record(
      z.string().min(1),
      z.strictObject({
        names: z.strictObject({
          fr: z.string().min(1),
          es: z.string().min(1),
          ht: z.string().min(1),
        }),
      })
    )
    .optional(),
  /**
   * Added 2026-12-12 (optional, so older readers ignore it): the "Apps" section, the mobile apps
   * that are live in a store, each linked to its web product by `product`. Footers list these apart
   * from the websites (the owner, 2026-12-12: "2 products categories for web and apps").
   */
  apps: z
    .array(
      z.strictObject({
        id: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
        product: z.string().min(1),
        name: z.string().min(1),
        tagline: oneLine,
        taglines: z.strictObject({ fr: oneLine, es: oneLine, ht: oneLine.optional() }).optional(),
        icon: z
          .url({ protocol: /^https$/ })
          .startsWith('https://jgb.solutions/assets/images/products/'),
        googlePlay: z
          .url({ protocol: /^https$/ })
          .startsWith('https://play.google.com/store/apps/details?id=')
          .nullable(),
        appStore: z
          .url({ protocol: /^https$/ })
          .startsWith('https://apps.apple.com/')
          .nullable(),
      })
    )
    .optional(),
  products: z.array(
    z.strictObject({
      id: z.string().min(1),
      name: z.string().min(1),
      tagline: z.string().min(1),
      /**
       * Added 2026-12-07 (optional, so older readers ignore it): the tagline in other languages,
       * keyed by language code. Readers show the screen's language and fall back to `tagline`
       * (English). Same one-line limit as `tagline`.
       */
      taglines: z.strictObject({ fr: oneLine, es: oneLine, ht: oneLine.optional() }).optional(),
      url: z.url({ protocol: /^https$/ }),
      kind: z.enum(['web-app', 'game', 'media']),
      /** The footer column it's listed under ("Entertainment", "Games", "Tools", "Podcasts"). */
      category: z.string().min(1),
      /** Square icon, hosted here (public/assets/images/products/). */
      icon: z
        .url({ protocol: /^https$/ })
        .startsWith('https://jgb.solutions/assets/images/products/'),
      /**
       * Its mobile app, when it has one: the link scheme that opens it (`musivo://`), its iOS bundle
       * id and Android package, and its store pages once published (null until then). Optional:
       * readers that don't know it ignore it.
       */
      app: z
        .strictObject({
          scheme: z.string().regex(/^[a-z][a-z0-9+.-]*$/),
          ios: z.string().regex(/^[a-z0-9]+(\.[a-z0-9-]+)+$/i),
          android: z.string().regex(/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/),
          appStore: z
            .url({ protocol: /^https$/ })
            .startsWith('https://apps.apple.com/')
            .nullable(),
          googlePlay: z
            .url({ protocol: /^https$/ })
            .startsWith('https://play.google.com/store/apps/details?id=')
            .nullable(),
        })
        .optional(),
    })
  ),
})

describe('public/products.json', () => {
  it('matches the shape every product reads, with unique ids', () => {
    const { products } = productsFeed.parse(feed)
    expect(products.length).toBeGreaterThan(0)
    expect(new Set(products.map(p => p.id)).size).toBe(products.length)
  })

  it('has an icon file for every product', () => {
    for (const { icon } of productsFeed.parse(feed).products) {
      const path = `public${new URL(icon).pathname}`
      expect(existsSync(path), path).toBe(true)
    }
  })
})

describe('category names in the feed', () => {
  it('names every footer column in French, Spanish and Haitian Creole', () => {
    const { categories, products } = productsFeed.parse(feed)
    for (const { category } of products) expect(categories?.[category], category).toBeDefined()
  })
})

describe('taglines in the feed', () => {
  it('give every product its tagline in French and Spanish', () => {
    for (const { id, tagline, taglines } of productsFeed.parse(feed).products) {
      expect(taglines, id).toBeDefined()
      expect(oneLine.safeParse(tagline).success, id).toBe(true)
    }
  })
})

describe('store badges in the feed', () => {
  it('point at badge files served by this site', () => {
    const { badges } = productsFeed.parse(feed)
    expect(badges).toBeDefined()
    for (const badge of Object.values(badges ?? {})) {
      const path = `public${new URL(badge.image).pathname}`
      expect(existsSync(path), path).toBe(true)
    }
  })
})

describe('apps in the feed', () => {
  it('list exactly the products whose app is live in a store, with the same store links', () => {
    const { apps = [], products } = productsFeed.parse(feed)
    const live = products.filter(p => p.app && (p.app.googlePlay || p.app.appStore))
    expect(apps.map(a => a.product)).toEqual(live.map(p => p.id))
    for (const app of apps) {
      const product = live.find(p => p.id === app.product)
      expect(app.googlePlay, app.id).toBe(product?.app?.googlePlay ?? null)
      expect(app.appStore, app.id).toBe(product?.app?.appStore ?? null)
      expect(app.googlePlay || app.appStore, app.id).toBeTruthy()
    }
  })

  it('have unique ids and use their product name and icon', () => {
    const { apps = [], products } = productsFeed.parse(feed)
    expect(new Set(apps.map(a => a.id)).size).toBe(apps.length)
    for (const app of apps) {
      const product = products.find(p => p.id === app.product)
      expect(product, app.id).toBeDefined()
      expect(app.name, app.id).toBe(product?.name ?? '')
      expect(app.icon, app.id).toBe(product?.icon ?? '')
    }
  })
})

describe('FEATURED_PRODUCT', () => {
  it('is one of our products', () => {
    expect(feed.products.map(p => p.id)).toContain(FEATURED_PRODUCT)
  })
})
