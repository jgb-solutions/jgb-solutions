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
const badgeImage = {
  image: z.url({ protocol: /^https$/ }).startsWith('https://jgb.solutions/assets/images/badges/'),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
}
/** `sizes` (optional): smaller copies of the same artwork, scaled only. */
const storeBadge = z.strictObject({
  ...badgeImage,
  alt: z.string().min(1),
  sizes: z.array(z.strictObject(badgeImage)).min(1).optional(),
})

/** A tagline fits one line on a phone (docs/PRODUCTS-FEED.md): about 30 characters, no final period. */
const oneLine = z
  .string()
  .min(1)
  .max(32)
  .refine(text => !text.endsWith('.'), 'no final period')

/** The stores an app can list, and the start of a real app page on each. Add a store here first. */
const STORES = ['googlePlay', 'appStore', 'galaxyStore', 'amazonAppstore'] as const
const STORE_PREFIXES: Record<(typeof STORES)[number], ReadonlyArray<string>> = {
  googlePlay: ['https://play.google.com/store/apps/details?id='],
  appStore: ['https://apps.apple.com/'],
  galaxyStore: ['https://galaxystore.samsung.com/detail/'],
  amazonAppstore: ['https://www.amazon.com/dp/', 'https://www.amazon.com/gp/mas/dl/android?p='],
}

const productsFeed = z.object({
  version: z.literal(1),
  /** Added 2026-11-22 (optional, so older readers ignore it): the official store badges. */
  badges: z
    .strictObject({
      googlePlay: storeBadge,
      appStore: storeBadge,
      /** Added 2026-12-29. */
      amazonAppstore: storeBadge.optional(),
    })
    .optional(),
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
        /**
         * Its store pages, in the order the footer shows their badges (the owner, 2026-12-12: more
         * stores per app later). Each URL starts with its own store's prefix (STORE_PREFIXES).
         */
        stores: z
          .array(z.strictObject({ store: z.enum(STORES), url: z.url({ protocol: /^https$/ }) }))
          .min(1),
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
          /** Added 2026-12-29 (optional): the US store page; absent or null until published there. */
          amazonAppstore: z
            .url({ protocol: /^https$/ })
            .startsWith('https://www.amazon.com/dp/')
            .nullable()
            .optional(),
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
      for (const { image } of [badge, ...(badge.sizes ?? [])]) {
        const path = `public${new URL(image).pathname}`
        expect(existsSync(path), path).toBe(true)
      }
    }
  })

  it('state the real size of each PNG', async () => {
    const { badges } = productsFeed.parse(feed)
    for (const badge of Object.values(badges ?? {})) {
      for (const { image, width, height } of [badge, ...(badge.sizes ?? [])]) {
        if (!image.endsWith('.png')) continue
        const size = await new Bun.Image(`public${new URL(image).pathname}`).metadata()
        expect([size.width, size.height], image).toEqual([width, height])
      }
    }
  })
})

describe('apps in the feed', () => {
  it('list exactly the products whose app is live in a store, with the same store links', () => {
    const { apps = [], products } = productsFeed.parse(feed)
    const live = products.filter(
      p => p.app && (p.app.googlePlay || p.app.appStore || p.app.amazonAppstore)
    )
    expect(apps.map(a => a.product)).toEqual(live.map(p => p.id))
    for (const app of apps) {
      const product = live.find(p => p.id === app.product)
      const url = (store: string) => app.stores.find(s => s.store === store)?.url ?? null
      expect(url('googlePlay'), app.id).toBe(product?.app?.googlePlay ?? null)
      expect(url('appStore'), app.id).toBe(product?.app?.appStore ?? null)
      expect(url('amazonAppstore'), app.id).toBe(product?.app?.amazonAppstore ?? null)
    }
  })

  it("link each store only to that store's own app pages, once per app", () => {
    const { apps = [] } = productsFeed.parse(feed)
    for (const app of apps) {
      expect(new Set(app.stores.map(s => s.store)).size, app.id).toBe(app.stores.length)
      for (const { store, url } of app.stores) {
        expect(
          STORE_PREFIXES[store].some(prefix => url.startsWith(prefix)),
          `${app.id} ${store}`
        ).toBe(true)
      }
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
