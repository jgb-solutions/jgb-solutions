import { describe, expect, it } from 'bun:test'
import type { StoreFeed } from '@/lib/app-stores'
import fixture from '@/test/fixtures/app-stores-preview.json'
import {
  appCategoryIn,
  platforms,
  playApps,
  playAppsIn,
  playBadge,
  storeLinks,
  storeLinksIn,
} from '@/lib/app-stores'
import { mobileAppJsonLd } from '@/lib/seo'

const PLAY = fixture.musivo.googlePlay
const APP_STORE = fixture.musivo.appStore

const testFeed: StoreFeed = {
  products: [
    { id: 'both', category: 'Entertainment', app: { googlePlay: PLAY, appStore: APP_STORE } },
    { id: 'android', category: 'Tools', app: { googlePlay: PLAY, appStore: null } },
    { id: 'empty', category: 'Reference', app: { googlePlay: null, appStore: null } },
    { id: 'web-only', category: 'Games' },
    { id: 'wrong-host', app: { googlePlay: 'https://example.com/app', appStore: null } },
  ],
}

const project = {
  slug: 'both',
  title: 'Both',
  description: 'An app in both stores.',
  image: '/assets/images/projects/both/featured.jpg',
}

describe('store links', () => {
  it('read the filled links', () => {
    expect(storeLinksIn(testFeed, 'both')).toEqual({
      googlePlay: PLAY,
      appStore: APP_STORE,
      amazonAppstore: null,
    })
    expect(storeLinksIn(testFeed, 'android')).toEqual({
      googlePlay: PLAY,
      appStore: null,
      amazonAppstore: null,
    })
  })

  it('are empty for null links, web-only products, client work and other hosts', () => {
    const none = { googlePlay: null, appStore: null, amazonAppstore: null }
    for (const slug of ['empty', 'web-only', 'client-site', 'wrong-host']) {
      expect(storeLinksIn(testFeed, slug)).toEqual(none)
    }
  })

  it('are empty on the live feed for a product with no app', () => {
    expect(storeLinks('emojiverse')).toEqual({
      googlePlay: null,
      appStore: null,
      amazonAppstore: null,
    })
  })
})

describe('platforms', () => {
  it('lists Web plus each store the app is in', () => {
    expect(platforms(storeLinksIn(testFeed, 'both'))).toEqual(['Web', 'Android', 'iOS'])
    expect(platforms(storeLinksIn(testFeed, 'android'))).toEqual(['Web', 'Android'])
  })

  it('is empty without an app, so web-only products show no chips', () => {
    expect(platforms(storeLinksIn(testFeed, 'empty'))).toEqual([])
    expect(platforms(storeLinksIn(testFeed, 'web-only'))).toEqual([])
  })
})

describe('mobile app structured data', () => {
  it('has one MobileApplication per store, with its OS and store URL', () => {
    const entries = mobileAppJsonLd(
      project,
      storeLinksIn(testFeed, 'both'),
      appCategoryIn(testFeed, 'both')
    )
    expect(entries).toHaveLength(2)
    expect(entries[0]).toMatchObject({
      '@type': 'MobileApplication',
      name: 'Both',
      operatingSystem: 'Android',
      applicationCategory: 'EntertainmentApplication',
      url: PLAY,
      installUrl: PLAY,
      offers: { '@type': 'Offer', price: '0' },
    })
    expect(entries[1]).toMatchObject({ operatingSystem: 'iOS', url: APP_STORE })
  })

  it('is empty without store links', () => {
    expect(
      mobileAppJsonLd(project, storeLinksIn(testFeed, 'empty'), 'UtilitiesApplication')
    ).toEqual([])
  })
})

describe('playAppsIn', () => {
  const feed = {
    apps: [
      {
        id: 'musivo',
        product: 'musivo',
        name: 'Musivo',
        tagline: 'Songs, artists and albums',
        taglines: { fr: 'Chansons, artistes et albums' },
        icon: 'https://jgb.solutions/assets/images/products/musivo.svg',
        stores: [
          {
            store: 'googlePlay',
            url: 'https://play.google.com/store/apps/details?id=solutions.jgb.musivo',
          },
        ],
      },
      {
        id: 'ios-only',
        product: 'ios-only',
        name: 'iOS only',
        tagline: 'No Play page',
        icon: 'https://jgb.solutions/assets/images/products/x.svg',
        stores: [{ store: 'appStore', url: 'https://apps.apple.com/app/id1' }],
      },
    ],
  }

  it('lists the apps live on Google Play, with the icon as a local path', () => {
    expect(playAppsIn(feed, 'en')).toEqual([
      {
        id: 'musivo',
        product: 'musivo',
        name: 'Musivo',
        tagline: 'Songs, artists and albums',
        icon: '/assets/images/products/musivo.svg',
        googlePlay: 'https://play.google.com/store/apps/details?id=solutions.jgb.musivo',
        amazonAppstore: null,
      },
    ])
  })

  it('uses the tagline in the page language, English when there is none', () => {
    expect(playAppsIn(feed, 'fr')[0].tagline).toBe('Chansons, artistes et albums')
  })

  it('is empty without an apps list', () => {
    expect(playAppsIn({}, 'en')).toEqual([])
  })
})

describe('the real feed', () => {
  it('has at least our five apps on Google Play', () => {
    const ids = playApps('en').map(app => app.id)
    for (const id of ['jgb-tools', 'cinetta', 'musivo', 'on-air', 'top-facts']) {
      expect(ids).toContain(id)
    }
  })
})

describe('playBadge', () => {
  it('picks the badge by language', () => {
    expect(playBadge('en').src).toBe('/assets/images/badges/google-play.png')
    expect(playBadge('fr').src).toBe('/assets/images/badges/google-play-fr.png')
  })
})

describe('Amazon Appstore links', () => {
  it('are read from the feed, and only a US store page counts', () => {
    const app = (amazonAppstore: string) => ({
      products: [{ id: 'a', app: { googlePlay: null, appStore: null, amazonAppstore } }],
    })
    const url = 'https://www.amazon.com/dp/B000000000'
    expect(storeLinksIn(app(url), 'a').amazonAppstore).toBe(url)
    expect(
      storeLinksIn(app('https://www.amazon.co.uk/dp/B000000000'), 'a').amazonAppstore
    ).toBeNull()
  })

  it('are live for OnAir TV only', () => {
    expect(storeLinks('on-air').amazonAppstore).toBe('https://www.amazon.com/dp/B0HXT5TVJM')
    expect(storeLinks('musivo').amazonAppstore).toBeNull()
    expect(playApps('en').find(a => a.product === 'on-air')?.amazonAppstore).not.toBeNull()
  })
})
