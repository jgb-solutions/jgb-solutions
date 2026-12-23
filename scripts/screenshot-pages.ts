/**
 * The pages scripts/capture-screenshots.ts captures for each project: the first shot becomes
 * featured.jpg (the card image), the next six screenshot-1.jpg … screenshot-6.jpg (the gallery).
 * Six different pages or views per project; single-page sites use sections further down or
 * interactive states (AGENTS.md).
 */
import type { Page } from 'playwright-core'

export type Shot = {
  /** Path on the project's site, or a full URL. */
  path: string
  /** Scroll to this many pixels, or to the first element matching this selector. */
  scrollTo?: number | string
  /** Steps before the shot, for an interactive state (type into a tool, open a dialog…). */
  act?: (page: Page) => Promise<void>
  /** Selectors hidden with CSS: cookie banners, chat bubbles, install prompts. */
  hide?: Array<string>
  /** Milliseconds to wait before the shot (default 1200). */
  wait?: number
}

export type Project = {
  base: string
  /** One of our own products: the capture may present itself as Chrome (see capture-screenshots.ts). */
  ownSite?: boolean
  /** Its pictures come only through wsrv.nl: don't block it, or they'd be missing. */
  allowWsrv?: boolean
  locale?: string
  colorScheme?: 'light' | 'dark'
  /** Capture with prefers-reduced-motion, for pages whose animation would land mid-frame. */
  reducedMotion?: boolean
  shots: Array<Shot>
}

const PARAGRAPH =
  'Tools is a set of free online tools that work in the browser, with no sign-up. Count words, check spelling, make a QR code, get a video thumbnail, preview how a link looks when shared, or check whether a site is down. Everything you type stays in the address, so a link brings it back.'

/** The order of these entries doesn't matter; each project is captured on its own. */
export const screenshotPages: Record<string, Project> = {
  'on-air': {
    ownSite: true,
    base: 'https://on-air.jgb.solutions',
    shots: [
      { path: '/' },
      { path: '/tv' },
      { path: '/live', wait: 3500 },
      { path: '/radio/genre/80s' },
      { path: '/podcasts' },
      { path: '/podcasts/itunes-1200361736', scrollTo: 420 },
      { path: '/tv/CBS.us', wait: 2500 },
    ],
  },
  'jgb-tools': {
    ownSite: true,
    base: 'https://tools.jgb.solutions',
    shots: [
      { path: '/' },
      {
        path: '/qr',
        act: async page => {
          await page.fill('input[placeholder="example.com/menu"]', 'https://jgb.solutions')
          await page.waitForTimeout(1500)
        },
      },
      { path: '/password-generator' },
      {
        path: '/proofreader',
        act: async page => {
          // It checks as you type; its own example has a few mistakes to show
          await page.getByRole('button', { name: 'Try an example' }).click()
          await page.waitForTimeout(4000)
        },
      },
      { path: '/word-counter', act: async page => page.fill('#wc-text', PARAGRAPH) },
      {
        path: '/thumbnail',
        act: async page => {
          await page.fill('#thumb-url', 'https://www.youtube.com/watch?v=jNQXAC9IVRw')
          await page.press('#thumb-url', 'Enter')
          await page.waitForTimeout(3000)
        },
      },
      {
        path: '/link-preview',
        act: async page => {
          await page.fill('#lp-url', 'https://jgb.solutions')
          await page.press('#lp-url', 'Enter')
          await page.waitForTimeout(5000)
        },
      },
    ],
  },
  'top-facts': {
    ownSite: true,
    base: 'https://top-facts.jgb.solutions',
    shots: [
      { path: '/' },
      { path: '/c' },
      { path: '/top/highest-mountains' },
      { path: '/top/most-starred-github-repos' },
      { path: '/whats-new' },
      { path: '/top/top-songs-us' },
      { path: '/c/tech' },
    ],
  },
  emojiverse: {
    ownSite: true,
    base: 'https://emojiverse.jgb.solutions',
    shots: [
      { path: '/' },
      { path: '/mix', wait: 3000 },
      { path: '/stickers', wait: 2000 },
      { path: '/text-art' },
      { path: '/emoji/waving-hand' },
      { path: '/category/food-drink', wait: 4000 },
      { path: '/fr' },
    ],
  },
  sealedhub: {
    ownSite: true,
    allowWsrv: true,
    base: 'https://sealedhub.jgb.solutions',
    shots: [
      { path: '/', wait: 2500 },
      { path: '/apps/org.videolan.vlc', wait: 2500 },
      { path: '/mac', wait: 2500 },
      { path: '/linux/org.blender.Blender', wait: 2500 },
      { path: '/categories', wait: 1500 },
      { path: '/how-we-check' },
      { path: '/fr', wait: 2500 },
    ],
  },
  'simone-fievre': {
    base: 'https://www.simonefievre.com',
    locale: 'fr-CA',
    shots: [
      { path: '/' },
      { path: '/biographie' },
      { path: '/gallerie' },
      { path: '/sim-creation' },
      { path: '/sim-beauty-shop' },
      { path: '/boutique' },
      { path: '/blog' },
    ],
  },
  'jgb-solutions': {
    base: 'https://jgb.solutions',
    ownSite: true,
    reducedMotion: true,
    shots: [
      { path: '/' },
      { path: '/services' },
      { path: '/products' },
      { path: '/projects' },
      { path: '/about' },
      { path: '/services/websites' },
      { path: '/projects/top-facts' },
    ],
  },
}
