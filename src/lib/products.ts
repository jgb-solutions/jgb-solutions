import feed from '../../public/products.json'
import type { Locale } from '@/lib/i18n'
import type { Project } from '@/lib/projects'
import type { ProductKind } from '@/lib/seo'
import { projectsFor } from '@/lib/projects'

/**
 * public/products.json is the one list of JGB Solutions' own products (apps and media sites we
 * build and run). It's served at https://jgb.solutions/products.json, where every product reads it
 * for its "More from JGB Solutions" links, and this site uses it for the Products page. Everything
 * else is client work. The user decides which is which: ask before adding one.
 * Ti Kwen Pam is also ours but hidden (draft) at the user's request, so it isn't in the list.
 * Its shape is checked by src/lib/products.test.ts (kept out of here so zod stays out of the
 * page bundle). PRODUCT_SLUGS: product ids in display order; each is also the slug of the
 * product's project page.
 */
export const PRODUCT_SLUGS: ReadonlyArray<string> = feed.products.map(p => p.id)

/** What kind of product a slug is (web app, game or media site), or undefined for client work. */
export function productKind(slug: string): ProductKind | undefined {
  return feed.products.find(p => p.id === slug)?.kind as ProductKind | undefined
}

/** This site's own write-up: neither a product nor client work on the home page. */
export const SITE_SLUG = 'jgb-solutions'

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order

/**
 * The product this site features: the home page's full-width card and the top of the Products page
 * (the owner's choice, 2026-11-10). The others follow in products.json's order, which every
 * product's footer also uses, so the feature is set here instead of by reordering the feed.
 */
export const FEATURED_PRODUCT = 'musivo'

/** Our products, featured one first, in a language. */
export function productsFor(locale: Locale): Array<Project> {
  const projects = projectsFor(locale)
  return [FEATURED_PRODUCT, ...PRODUCT_SLUGS.filter(slug => slug !== FEATURED_PRODUCT)].flatMap(
    slug => {
      const project = projects.find(p => p.slug === slug)
      return project ? [project] : []
    }
  )
}

/** Client work (not our products, not this site), in a language. */
export function clientProjectsFor(locale: Locale): Array<Project> {
  return projectsFor(locale)
    .filter(p => !PRODUCT_SLUGS.includes(p.slug) && p.slug !== SITE_SLUG)
    .sort(byOrder)
}

export const products = productsFor('en')

export const clientProjects = clientProjectsFor('en')
