/**
 * Writes a 1200×630 share image for every page in the sitemap (except the English home page, which
 * uses public/og-image.png from generate-brand-images.ts) to public/og/<path>.jpg, and the French
 * pages' cards to public/og/fr/, the files `shareImagePath()` in src/lib/share.ts points to.
 * Project pages show the project's screenshot.
 *
 * Run it after adding a page or a project, or changing a title or a featured image:
 *   bun run generate:collections && bun scripts/generate-share-images.ts
 * A test (src/lib/share.test.ts) fails when a sitemap page has no image.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'
import satori from 'satori'
import sharp from 'sharp'
import {
  BRAND_COLORS,
  JGB_LETTERS,
  SOLUTIONS_TRANSFORM,
  SOLUTIONS_WORD,
  VIEW_BOX,
} from '../src/lib/brand'
import { frenchText } from '../src/lib/i18n'
import { PRODUCT_SLUGS } from '../src/lib/products'
import { projectsFor } from '../src/lib/projects'
import { offeredServices } from '../src/lib/services'
import { shareImagePath } from '../src/lib/share'
import { sitemapEntries } from '../src/lib/sitemap'
import type { Locale } from '../src/lib/i18n'

const root = fileURLToPath(new URL('..', import.meta.url))
const font = (path: string) => readFileSync(join(root, 'node_modules/@fontsource', path))

const { orange, ink } = BRAND_COLORS
const paper = '#FFFFFF'
const mutedPaper = '#B8BCC2'

const FONTS = [
  { name: 'Saira', data: font('saira/files/saira-latin-800-normal.woff'), weight: 800 as const },
  { name: 'Inter', data: font('inter/files/inter-latin-400-normal.woff'), weight: 400 as const },
  {
    name: 'JetBrains Mono',
    data: font('jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff'),
    weight: 400 as const,
  },
]

type Node = { type: string; props: Record<string, unknown> }
const h = (
  type: string,
  style: Record<string, unknown>,
  ...children: Array<Node | string>
): Node => ({
  type,
  props: { style: { display: 'flex', ...style }, children },
})
const img = (
  src: string,
  width: number,
  height: number,
  style: Record<string, unknown> = {}
): Node => ({
  type: 'img',
  props: { src, width, height, style: { display: 'flex', ...style } },
})

const svgUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
const logo = svgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW_BOX}">` +
    `<path fill="${orange}" fill-rule="evenodd" d="${JGB_LETTERS}"/>` +
    `<path fill="${paper}" transform="${SOLUTIONS_TRANSFORM}" d="${SOLUTIONS_WORD}"/></svg>`
)
const [, , logoW, logoH] = VIEW_BOX.split(' ').map(Number)

interface Card {
  /** The page without its language prefix. */
  path: string
  locale: Locale
  label: string
  title: string
  text?: string
  /** A screenshot under public/ (4:3), shown on the right. */
  image?: string
}

type CardText = Omit<Card, 'path' | 'locale'>

const STATIC_CARDS: Record<string, CardText> = {
  '/services': {
    label: 'Services',
    title: 'Websites, e-commerce, apps and social media.',
    text: 'Designed, built and run for your business by one team.',
  },
  '/products': {
    label: 'Products',
    title: 'We build our own products too.',
    text: 'Free web apps and media sites, live and used every day.',
  },
  '/projects': {
    label: 'Work',
    title: "Websites and apps we've built.",
    text: 'Sites for businesses, organizations and creators, and our own products.',
  },
  '/about': {
    label: 'About',
    title: "Software that's fast, simple and made to last.",
    text: 'A web and mobile studio in Laval, Québec, building since 2009.',
  },
  '/privacy': {
    label: 'Privacy',
    title: 'Privacy Policy',
    text: 'How JGB Solutions handles your information.',
  },
}

/** The same cards in French (the French home page gets a card too, with the brand headline). */
const STATIC_CARDS_FR: Record<string, CardText> = frenchText({
  '/': {
    label: 'Web · Mobile · Réseaux sociaux',
    title: 'Sites web, boutiques en ligne, applications et réseaux sociaux.',
    text: 'Pour votre entreprise, par une seule équipe établie à Laval, au Québec.',
  },
  '/services': {
    label: 'Services',
    title: 'Sites web, commerce en ligne, applications et réseaux sociaux.',
    text: 'Conçus, réalisés et gérés pour votre entreprise par une seule équipe.',
  },
  '/products': {
    label: 'Produits',
    title: 'Nous créons aussi nos propres produits.',
    text: 'Des applications web et des sites médias gratuits, en ligne et utilisés chaque jour.',
  },
  '/projects': {
    label: 'Réalisations',
    title: 'Des sites web et des applications que nous avons réalisés.',
    text: 'Des sites pour des entreprises, des organismes et des créateurs, et nos propres produits.',
  },
  '/about': {
    label: 'À propos',
    title: 'Des logiciels rapides, simples et faits pour durer.',
    text: 'Un studio web et mobile établi à Laval, au Québec, depuis 2009.',
  },
  '/privacy': {
    label: 'Confidentialité',
    title: 'Politique de confidentialité',
    text: 'Comment JGB Solutions traite vos renseignements.',
  },
})

const LABELS = {
  en: { services: 'Services', product: 'Our product', client: 'Client work' },
  fr: { services: 'Services', product: 'Notre produit', client: 'Projet client' },
} as const

/** The orange strip at the bottom of every card. */
const STRIP: Record<Locale, string> = {
  en: 'WEB · E-COMMERCE · MOBILE · SOCIAL MEDIA',
  fr: 'WEB · COMMERCE EN LIGNE · MOBILE · RÉSEAUX SOCIAUX',
}

function cards(): Array<Card> {
  return sitemapEntries()
    .map(({ page: path, locale }): Card | undefined => {
      if (path === '/' && locale === 'en') return undefined
      const statics = locale === 'fr' ? STATIC_CARDS_FR : STATIC_CARDS
      if (statics[path]) return { path, locale, ...statics[path] }
      const labels = LABELS[locale]
      const service = offeredServices(locale).find(s => path === `/services/${s.slug}`)
      if (service) {
        return {
          path,
          locale,
          label: labels.services,
          title: service.title,
          text: service.shortDescription,
        }
      }
      const project = projectsFor(locale).find(p => path === `/projects/${p.slug}`)
      if (project) {
        const kind = PRODUCT_SLUGS.includes(project.slug) ? labels.product : labels.client
        return {
          path,
          locale,
          label: `${kind} · ${project.category}`,
          title: project.title,
          text: project.summary ?? project.description,
          image: project.image,
        }
      }
      throw new Error(`No share card for ${path} (${locale}): add it to STATIC_CARDS`)
    })
    .filter((card): card is Card => card !== undefined)
}

/** Cut at a word boundary, with an ellipsis, so the text fits in two lines. */
function clip(text: string, max: number) {
  if (text.length <= max) return text
  return `${text.slice(0, text.lastIndexOf(' ', max)).replace(/[,.;:]$/, '')}…`
}

const titleSize = (title: string, wide: boolean) => {
  const n = title.length
  if (wide) return n <= 20 ? 104 : n <= 34 ? 84 : 68
  return n <= 12 ? 84 : n <= 22 ? 66 : 54
}

/** The card fonts are Latin subsets without the narrow no-break space: use the plain no-break one. */
const printable = (text: string) => text.replaceAll('\u202F', '\u00A0')

async function render(input: Card) {
  const card = {
    ...input,
    label: printable(input.label),
    title: printable(input.title),
    text: input.text && printable(input.text),
  }
  const shot = card.image
    ? `data:image/jpeg;base64,${Buffer.from(
        await new Bun.Image(readFileSync(join(root, 'public', card.image)))
          .resize(900)
          .jpeg({ quality: 85 })
          .toBuffer()
      ).toString('base64')}`
    : undefined
  const wide = !shot

  const svg = await satori(
    h(
      'div',
      {
        width: '100%',
        height: '100%',
        flexDirection: 'column',
        backgroundColor: ink,
        color: paper,
      },
      h(
        'div',
        { flex: 1, padding: '56px 64px 48px', gap: 48, alignItems: 'stretch' },
        h(
          'div',
          { flex: 1, flexDirection: 'column', justifyContent: 'space-between' },
          img(logo, 220, Math.round((220 * logoH) / logoW)),
          h(
            'div',
            { flexDirection: 'column', gap: 18 },
            h(
              'div',
              {
                fontFamily: 'JetBrains Mono',
                fontSize: 22,
                letterSpacing: '0.14em',
                color: orange,
                textTransform: 'uppercase',
              },
              card.label
            ),
            h(
              'div',
              {
                fontFamily: 'Saira',
                fontWeight: 800,
                fontSize: titleSize(card.title, wide),
                lineHeight: 1.02,
                letterSpacing: '-0.02em',
              },
              card.title
            ),
            ...(card.text
              ? [
                  h(
                    'div',
                    {
                      fontFamily: 'Inter',
                      fontSize: 26,
                      lineHeight: 1.35,
                      color: mutedPaper,
                      maxWidth: wide ? 900 : 560,
                      // Two lines at most
                      maxHeight: 70,
                      overflow: 'hidden',
                    },
                    clip(card.text, wide ? 120 : 76)
                  ),
                ]
              : [])
          )
        ),
        ...(shot
          ? [
              h(
                'div',
                { alignItems: 'center' },
                img(shot, 456, 342, { border: `6px solid ${orange}`, objectFit: 'cover' })
              ),
            ]
          : [])
      ),
      h(
        'div',
        {
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: orange,
          color: ink,
          padding: '18px 64px',
          fontFamily: 'JetBrains Mono',
          fontSize: 22,
          letterSpacing: '0.12em',
        },
        h('div', {}, STRIP[card.locale]),
        h('div', {}, 'jgb.solutions')
      )
    ) as unknown as Parameters<typeof satori>[0],
    { width: 1200, height: 630, fonts: FONTS }
  )
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng()
  // sharp (not Bun.Image): mozjpeg encoder; Bun.Image's JPEGs are 12-31% larger at the same quality
  return sharp(png).jpeg({ quality: 82, mozjpeg: true }).toBuffer()
}

async function main() {
  mkdirSync(join(root, 'public', 'og', 'fr'), { recursive: true })
  // Only one language with --locale en|fr (default: both)
  const only = process.argv.includes('--locale') ? process.argv.at(-1) : undefined
  for (const card of cards()) {
    if (only && card.locale !== only) continue
    const image = shareImagePath(card.path, card.locale)
    writeFileSync(join(root, 'public', image), await render(card))
    // eslint-disable-next-line no-console -- command-line script output
    console.info(`${card.locale} ${card.path} → ${image}`)
  }
}

await main()
