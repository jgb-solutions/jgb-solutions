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

/** Race's practice page: types this share of the passage at a human pace. */
async function typePassage(page: Page, share: number) {
  const input = page.getByLabel('Type the passage here')
  await input.click()
  const text = (await page.locator('.passage').textContent()) ?? ''
  await input.pressSequentially(text.slice(0, Math.ceil(text.length * share)), { delay: 90 })
}

/** Presses the first button with this name, once the page is ready. */
async function press(page: Page, name: string) {
  await page.waitForTimeout(2500)
  await page.getByRole('button', { name }).first().click()
}

/** Domino Club: plays the first of our tiles that fits, then lets the others at the table answer. */
async function playTile(page: Page) {
  await page.waitForTimeout(3000)
  await page.locator('.your-hand button:enabled').first().click({ timeout: 5000 })
  await page.waitForTimeout(6000)
}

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
  cinetta: {
    ownSite: true,
    allowWsrv: true,
    base: 'https://cinetta.app',
    colorScheme: 'dark',
    shots: [
      { path: '/', wait: 3000 },
      { path: '/trending', wait: 2500 },
      { path: '/movie/dune-part-three-Q124714245', wait: 3000 },
      { path: '/streaming', wait: 2500 },
      { path: '/charts', wait: 2500 },
      { path: '/genres', wait: 2500 },
      { path: '/calendar', wait: 2500 },
    ],
  },
  musivo: {
    ownSite: true,
    allowWsrv: true,
    base: 'https://musivo.app',
    colorScheme: 'dark',
    shots: [
      { path: '/', wait: 3000 },
      { path: '/artists', wait: 2500 },
      { path: '/genres', wait: 2500 },
      { path: '/new', wait: 2500 },
      { path: '/videos', wait: 2500 },
      { path: '/artist/olivia-rodrigo-11152580', wait: 3000 },
      { path: '/concerts', wait: 2000 },
    ],
  },
  race: {
    ownSite: true,
    base: 'https://race.jgb.solutions',
    shots: [
      { path: '/' },
      { path: '/', scrollTo: 620 },
      { path: '/practice' },
      { path: '/practice', act: async page => typePassage(page, 0.5) },
      { path: '/practice', act: async page => typePassage(page, 1), wait: 2500 },
      { path: '/race' },
      {
        path: '/practice',
        act: async page => page.getByRole('button', { name: 'Change the look' }).click(),
      },
    ],
  },
  'street-brawl': {
    ownSite: true,
    base: 'https://dojorivals.jgb.solutions',
    colorScheme: 'dark',
    shots: [
      { path: '/', wait: 2500 },
      { path: '/fighters', wait: 2000 },
      { path: '/guide' },
      { path: '/controls' },
      { path: '/menu', wait: 2500 },
      { path: '/leaderboard', wait: 2000 },
      { path: '/fr', wait: 2500 },
    ],
  },
  'domino-club': {
    ownSite: true,
    base: 'https://domino.jgb.solutions',
    shots: [
      { path: '/', act: playTile, scrollTo: 0, wait: 1500 },
      { path: '/', act: playTile, scrollTo: 520, wait: 1500 },
      { path: '/', act: async page => press(page, 'How to play') },
      { path: '/', act: async page => press(page, 'Play with friends') },
      { path: '/', wait: 4000 },
      {
        path: '/',
        act: async page => {
          await page.getByRole('combobox').first().selectOption({ label: 'Français' })
        },
        wait: 3500,
      },
      {
        path: '/',
        act: async page => {
          await page.getByRole('combobox').first().selectOption({ label: 'Español' })
        },
        wait: 3500,
      },
    ],
  },
  'api-playground': {
    ownSite: true,
    base: 'https://playground.jgb.solutions',
    colorScheme: 'dark',
    shots: [
      { path: '/' },
      { path: '/', scrollTo: 960 },
      { path: '/', scrollTo: 1900 },
      { path: '/', scrollTo: 2700 },
      { path: '/docs' },
      { path: '/docs', scrollTo: 900 },
      { path: '/docs', scrollTo: 1800 },
    ],
  },
  techtalk: {
    ownSite: true,
    allowWsrv: true,
    base: 'https://techtalk.jgb.solutions',
    locale: 'fr-CA',
    shots: [
      { path: '/', wait: 2500 },
      { path: '/panelis', wait: 2000 },
      { path: '/epizod/13o648t30w81ide', wait: 3000 },
      { path: '/panelis/54722z8254k8rqq', wait: 2500 },
      { path: '/kontak' },
      { path: '/', scrollTo: 960, wait: 2500 },
      { path: '/epizod/56dv8ws2v54nh7s', wait: 3000 },
    ],
  },
  'anboudou-creations': {
    base: 'https://anboudoucreations.ca',
    shots: [
      // The first slide's words come in one after the other
      { path: '/en', wait: 6000 },
      { path: '/en', scrollTo: 720, wait: 2000 },
      { path: '/en/collections/sacs-a-main' },
      { path: '/en/collections/pochettes' },
      { path: '/en/collections/collection-metus' },
      { path: '/en/products/pochette-marabou' },
      { path: '/en/pages/a-propos', scrollTo: 760, wait: 2000 },
    ],
  },
  'experience-exquise': {
    base: 'https://www.experienceexquise.ca',
    locale: 'fr-CA',
    shots: [
      { path: '/', wait: 2500 },
      { path: '/galerie', wait: 2000 },
      { path: '/produits', wait: 2000 },
      { path: '/services/cake-design', wait: 2000 },
      { path: '/services/evenementiel', wait: 2000 },
      { path: '/produits/gateau-de-mariage', wait: 2000 },
      { path: '/produits/sweet-table', wait: 2000 },
    ],
  },
  eneph: {
    base: 'https://eneph.org',
    locale: 'fr-CA',
    shots: [
      { path: '/', wait: 2500 },
      { path: '/programmes' },
      { path: '/objectifs' },
      { path: '/gallerie', wait: 2000 },
      { path: '/equipe', wait: 2000 },
      { path: '/2021/08/09/atelier-de-formation-en-secourisme-18-mai-2021', wait: 2000 },
      { path: '/cat/medias', wait: 2000 },
    ],
  },
  'jc-cantave': {
    base: 'https://jccantave.com',
    locale: 'fr-CA',
    // Every page opens with the same picture: a little further down each one shows its own content
    shots: [
      { path: '/', wait: 2500 },
      { path: '/a-propos/', scrollTo: 300, wait: 2000 },
      { path: '/services/', scrollTo: 300, wait: 2000 },
      { path: '/services/photographie-aerienne/', scrollTo: 200, wait: 2000 },
      { path: '/galerie/', scrollTo: 300, wait: 2000 },
      { path: '/contact/', scrollTo: 300, wait: 2000 },
      { path: '/en/', scrollTo: 760, wait: 2000 },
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
