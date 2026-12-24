/**
 * Captures every project's screenshots from its live site: featured.jpg (the first page in the
 * list) and screenshot-1.jpg … screenshot-6.jpg, into public/assets/images/projects/<slug>/.
 * Pages, scroll positions and the bits to hide live in scripts/screenshot-pages.ts.
 *
 *   bun scripts/capture-screenshots.ts              every project
 *   bun scripts/capture-screenshots.ts cinetta race  only these
 *
 * Then check every image by eye (AGENTS.md: no visitor IP or location, no empty states or
 * spinners, blur offensive user content), and run `bun scripts/optimize-images.ts` and
 * `bun run share-images`.
 *
 * It uses the Chromium that Playwright keeps in PLAYWRIGHT_BROWSERS_PATH (shared cache on the
 * Mac mini); it's a heavy job there, so ask Control Center for the slot first.
 */
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { screenshotPages } from './screenshot-pages'
import type { Page } from 'playwright-core'
import type { Shot } from './screenshot-pages'

const root = fileURLToPath(new URL('..', import.meta.url))
const OUT = 'public/assets/images/projects'
/** 4:3 desktop capture at 1.25× (AGENTS.md), JPEG about quality 82. */
const VIEWPORT = { width: 1280, height: 960 }
const SCALE = 1.25
const QUALITY = 82
/** Ad slots stay empty in a headless browser: hidden on every site so they don't fill the shots. */
const ALWAYS_HIDE = ['[data-ad-slot-box]', 'aside[aria-label="Advertisement"]', 'ins.adsbygoogle']

const only = new Set(process.argv.slice(2))
const projects = Object.entries(screenshotPages).filter(([slug]) => !only.size || only.has(slug))
const unknown = [...only].filter(slug => !(slug in screenshotPages))
if (unknown.length) throw new Error(`No pages listed for: ${unknown.join(', ')}`)

/** Scroll to the bottom and back, so lazy images and scroll reveals have loaded. */
async function settle(page: Page) {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto'
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
      scrollTo(0, y)
      await new Promise(resolve => setTimeout(resolve, 120))
    }
    scrollTo(0, 0)
  })
}

async function capture(page: Page, base: string, shot: Shot, file: string) {
  const url = new URL(shot.path, base).toString()
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 }).catch(async () => {
    // Sites with long-polling or analytics never go idle: the load event is enough there
    await page.goto(url, { waitUntil: 'load', timeout: 60_000 })
  })
  // Cookie banners, chat bubbles and the like: hidden with CSS, never clicked (no consent given)
  const hide = [...ALWAYS_HIDE, ...(shot.hide ?? [])]
  await page.addStyleTag({ content: `${hide.join(',')} { display: none !important; }` })
  await settle(page)
  if (shot.act) await shot.act(page)
  if (shot.scrollTo !== undefined)
    await page.evaluate(
      target =>
        typeof target === 'number'
          ? scrollTo(0, target)
          : document.querySelector(target)?.scrollIntoView({ block: 'start' }),
      shot.scrollTo
    )
  // Images that fall back to another source (when a resizing proxy refuses this machine) arrive late:
  // wait until every image has loaded or failed, up to 15 s, before the shot.
  await page
    .waitForFunction(() => [...document.images].every(image => image.complete), undefined, {
      timeout: 15_000,
    })
    .catch(() => undefined)
  await page.waitForTimeout(shot.wait ?? 1200)
  await page.screenshot({ path: file, type: 'jpeg', quality: QUALITY })
}

const browser = await chromium.launch()

async function chromeUserAgent() {
  const page = await browser.newPage()
  const agent = await page.evaluate(() => navigator.userAgent)
  await page.close()
  return agent.replace('HeadlessChrome', 'Chrome')
}
try {
  for (const [slug, project] of projects) {
    const dir = join(root, OUT, slug)
    await mkdir(dir, { recursive: true })
    const context = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: SCALE,
      // Some of our own sites turn away "HeadlessChrome" as a crawler; for those only (`ownSite`),
      // the capture says Chrome. Client and third-party sites get the default, and a block is reported.
      ...(project.ownSite ? { userAgent: await chromeUserAgent() } : {}),
      // Our own strict sites (SealedHub) refuse the style tag that hides banners; only this browser skips it.
      bypassCSP: project.ownSite ?? false,
      locale: project.locale ?? 'en-CA',
      colorScheme: project.colorScheme ?? 'light',
      // Animated heroes hold one steady frame for the shot.
      reducedMotion: project.reducedMotion ? 'reduce' : 'no-preference',
    })
    // wsrv.nl refuses this machine's IP: block it here so sites fall back to their original images
    // at once, instead of sending it requests it will refuse.
    // A site whose icons and pictures come only from wsrv.nl sets `allowWsrv` (it answered on 2026-12-23).
    if (!project.allowWsrv) await context.route('https://wsrv.nl/**', route => route.abort())
    // Our own captures aren't visits: keep them out of the statistics.
    await context.route(
      /googletagmanager\.com|google-analytics\.com|cloudflareinsights\.com/,
      route => route.abort()
    )
    // Nor ad views: no ad is ever loaded by a capture.
    await context.route(
      /googlesyndication\.com|doubleclick\.net|googleadservices\.com|adtrafficquality\.google/,
      route => route.abort()
    )
    const page = await context.newPage()
    const names = ['featured', ...project.shots.slice(1).map((_, i) => `screenshot-${i + 1}`)]
    for (const [i, shot] of project.shots.entries()) {
      const file = join(dir, `${names[i]}.jpg`)
      try {
        await capture(page, project.base, shot, file)
        // eslint-disable-next-line no-console -- command-line script output
        console.info(`✓ ${slug}/${names[i]}  ${shot.path}`)
      } catch (error) {
        // eslint-disable-next-line no-console -- command-line script output
        console.error(`✗ ${slug}/${names[i]}  ${shot.path}: ${(error as Error).message}`)
        process.exitCode = 1
      }
    }
    await context.close()
  }
} finally {
  await browser.close()
}
