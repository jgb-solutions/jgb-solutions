import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'bun:test'
import {
  DICTIONARIES,
  FRENCH_SECTIONS,
  FRENCH_SERVICE_SLUGS,
  frenchTypography,
  localeOfPath,
  localizePath,
  routePath,
} from '@/lib/i18n'
import { frenchRedirectRules } from '@/lib/locale-paths'
import { OFFERED_SERVICES, offeredServices } from '@/lib/services'

const root = fileURLToPath(new URL('../..', import.meta.url))

// Load every module that defines text, so each dictionary registers itself (DICTIONARIES)
const sources = [...new Bun.Glob('src/**/*.{ts,tsx}').scanSync(root)].filter(
  file => !/\.test\.|routeTree\.gen|\/test\//.test(file)
)
for (const file of sources) {
  if (readFileSync(join(root, file), 'utf8').includes('defineCopy({')) {
    await import(join(root, file))
  }
}

/** Every text in a dictionary, with its path (`fr.steps.0.title`); functions are called with "X". */
function texts(value: unknown, path: string): Array<[string, string]> {
  if (typeof value === 'string') return [[path, value]]
  if (typeof value === 'function') {
    const fn = value as (...args: Array<unknown>) => string
    return [[path, fn(...Array.from({ length: fn.length }, () => 'X'))]]
  }
  if (Array.isArray(value)) return value.flatMap((item, i) => texts(item, `${path}.${i}`))
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) => texts(item, `${path}.${key}`))
  }
  return []
}

/** The dictionary's shape: keys, list lengths and which entries are functions. */
function shape(value: unknown): unknown {
  if (typeof value === 'string') return 'text'
  if (typeof value === 'function') return `fn/${value.length}`
  if (Array.isArray(value)) return value.map(shape)
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => [key, shape(item)])
    )
  }
  return typeof value
}

/** French typography problems in a string, if any. */
function typographyProblems(text: string): Array<string> {
  const problems: Array<string> = []
  if (/[ ][:;?!]/.test(text)) problems.push('breaking space before : ; ? !')
  if (/[\p{L}\d)»][;?!]/u.test(text)) problems.push('no space before ; ? !')
  if (/\p{L}:(?!\/\/)/u.test(text)) problems.push('no space before :')
  if (/"/.test(text)) problems.push('straight quotes: use « »')
  if (/\p{L}'\p{L}/u.test(text)) problems.push('straight apostrophe')
  return problems
}

describe('language paths', () => {
  it('give every page its French address and back', () => {
    expect(localizePath('/', 'fr')).toBe('/fr')
    expect(localizePath('/about', 'fr')).toBe('/fr/a-propos')
    expect(localizePath('/projects/musivo', 'fr')).toBe('/fr/realisations/musivo')
    expect(localizePath('/services/websites', 'fr')).toBe('/fr/services/sites-web')
    expect(localizePath('/projects?show=products', 'fr')).toBe('/fr/realisations?show=products')
    expect(localizePath('/fr/a-propos', 'en')).toBe('/about')
    expect(routePath('/fr')).toBe('/')
    expect(routePath('/fr/services/boutiques-shopify')).toBe('/services/shopify')
    expect(localeOfPath('/fr/services/sites-web')).toBe('fr')
    expect(localeOfPath('/french-page')).toBe('en')
    expect(localeOfPath('/')).toBe('en')
  })

  it('understand English slugs under /fr, so they can move to the French address', () => {
    expect(routePath('/fr/about')).toBe('/about')
    expect(localizePath(routePath('/fr/projects/musivo'), 'fr')).toBe('/fr/realisations/musivo')
  })

  it('never point to another site', () => {
    for (const path of ['//evil.example/x', '/\\evil.example', '/fr//evil.example']) {
      for (const locale of ['en', 'fr'] as const) {
        const out = localizePath(path, locale)
        expect(out.startsWith('/')).toBe(true)
        expect(out.startsWith('//')).toBe(false)
        expect(new URL(out, 'https://jgb.solutions').origin).toBe('https://jgb.solutions')
      }
    }
  })

  it('send old French addresses to the French one with a 301, and only on this site', () => {
    const rules = frenchRedirectRules()
    // Where the host sends a path, matched the way Nitro and Vercel match route rules: an exact
    // path, or `<prefix>/**` with the rest of the path put in place of the target's `**`
    const redirect = (path: string) => {
      for (const [from, { redirect: rule }] of Object.entries(rules)) {
        if (from === path) return rule.to
        const prefix = from.endsWith('/**') ? from.slice(0, -3) : undefined
        if (prefix !== undefined && path.startsWith(`${prefix}/`))
          return rule.to.replace('**', path.slice(prefix.length + 1))
      }
      return undefined
    }
    expect(redirect('/fr/about')).toBe('/fr/a-propos')
    expect(redirect('/fr/projects')).toBe('/fr/realisations')
    expect(redirect('/fr/projects/musivo')).toBe('/fr/realisations/musivo')
    expect(redirect('/fr/products')).toBe('/fr/produits')
    expect(redirect('/fr/privacy')).toBe('/fr/confidentialite')
    expect(redirect('/fr/services/shopify')).toBe('/fr/services/boutiques-shopify')
    // French addresses, English pages and odd paths: no redirect at all
    for (const path of [
      '/fr',
      '/fr/a-propos',
      '/fr/realisations/musivo',
      '/fr/services',
      '/about',
      '/fresh',
      '/fr//evil.example',
      '/fr/%5Cevil.example',
      '/fr/\\evil.example',
    ]) {
      expect(redirect(path)).toBeUndefined()
    }
    // Every rule is permanent and lands under /fr/ on this site, whatever fills its `**`
    for (const { redirect: rule } of Object.values(rules)) {
      expect(rule.status).toBe(301)
      expect(rule.to.startsWith('/fr/')).toBe(true)
    }
    for (const path of ['/fr/projects//evil.example', '/fr/about//evil.example/x']) {
      const target = redirect(path) ?? path
      expect(target.startsWith('/fr/')).toBe(true)
      expect(new URL(target, 'https://jgb.solutions').origin).toBe('https://jgb.solutions')
    }
    // Generated from the slug map: one exact rule and one `/**` rule per renamed section
    const renamed = Object.entries(FRENCH_SECTIONS).filter(
      ([english, french]) => english !== french
    )
    for (const [english, french] of renamed) {
      expect(rules[`/fr/${english}`]?.redirect.to).toBe(`/fr/${french}`)
      expect(rules[`/fr/${english}/**`]?.redirect.to).toBe(`/fr/${french}/**`)
    }
  })

  it('have a French slug for every route and service, lowercase without accents', () => {
    // Every route's path, from the generated route tree's list (routeTree.gen.ts)
    const generated = readFileSync(join(root, 'src/routeTree.gen.ts'), 'utf8')
    const list = /fullPaths:((?:\s*\|\s*'[^']*')+)/.exec(generated)?.[1] ?? ''
    const paths = [...list.matchAll(/'([^']*)'/g)].map(match => match[1])
    // The switched-off blog is English only; the sitemap is a file
    const pages = paths.filter(path => path !== '/' && !/^\/(posts|sitemap)/.test(path))
    expect(pages.length).toBeGreaterThan(4)
    for (const path of pages) {
      const section = path.split('/')[1]
      expect(`${path}: ${section in FRENCH_SECTIONS}`).toBe(`${path}: true`)
    }
    for (const service of OFFERED_SERVICES) {
      expect(`${service.slug}: ${service.slug in FRENCH_SERVICE_SLUGS}`).toBe(
        `${service.slug}: true`
      )
    }
    for (const slug of [
      ...Object.values(FRENCH_SECTIONS),
      ...Object.values(FRENCH_SERVICE_SLUGS),
    ]) {
      expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    }
  })
})

describe('French typography', () => {
  it('puts no-break spaces where French needs them', () => {
    expect(frenchTypography('Un projet en tête ? Oui : « bien » ! 10 %')).toBe(
      'Un projet en tête\u202F? Oui\u00A0: «\u202Fbien\u202F»\u202F! 10\u202F%'
    )
    expect(frenchTypography("l'application")).toBe('l’application')
  })
})

describe('dictionaries', () => {
  it('are all loaded', () => {
    expect(DICTIONARIES.length).toBeGreaterThan(15)
  })

  it('have the same keys, lists and placeholders in French as in English', () => {
    for (const dictionary of DICTIONARIES) {
      expect(shape(dictionary.fr)).toEqual(shape(dictionary.en))
    }
  })

  it('have no empty text', () => {
    for (const dictionary of DICTIONARIES) {
      for (const [path, text] of [...texts(dictionary.en, 'en'), ...texts(dictionary.fr, 'fr')]) {
        expect(`${path}: ${text.trim() ? 'ok' : 'empty'}`).toBe(`${path}: ok`)
      }
    }
  })

  it('follow French typography', () => {
    const problems = DICTIONARIES.flatMap(dictionary =>
      texts(dictionary.fr, 'fr').flatMap(([path, text]) =>
        typographyProblems(text).map(problem => `${path} "${text}": ${problem}`)
      )
    )
    expect(problems).toEqual([])
  })
})

describe('services in French', () => {
  const french = offeredServices('fr')

  it('cover every offered service, with the same lists as in English', () => {
    expect(french.map(s => s.slug)).toEqual(OFFERED_SERVICES.map(s => s.slug))
    for (const [index, service] of OFFERED_SERVICES.entries()) {
      const fr = french[index]
      expect(fr.title).not.toBe(service.title)
      expect(fr.description).not.toBe(service.description)
      expect(fr.offerings.length).toBe(service.offerings.length)
      expect(fr.highlights?.length).toBe(service.highlights?.length)
      expect(fr.audience?.length).toBe(service.audience?.length)
      expect(fr.faq?.length).toBe(service.faq?.length)
      expect(fr.caseStudy?.points.length).toBe(service.caseStudy?.points.length)
    }
  })

  it('follow French typography', () => {
    const problems = texts(french, 'services').flatMap(([path, text]) =>
      typographyProblems(text).map(problem => `${path} "${text}": ${problem}`)
    )
    expect(problems).toEqual([])
  })
})

describe('project write-ups in French', () => {
  const dir = join(root, 'content/projects')
  const published = readdirSync(dir)
    .filter(file => file.endsWith('.mdx'))
    .filter(file => !/^draft:\s*true/m.test(readFileSync(join(dir, file), 'utf8')))

  it('exist for every published project, with the same services list', () => {
    const missing = published.filter(file => !readdirSync(join(dir, 'fr')).includes(file))
    expect(missing).toEqual([])
    for (const file of published) {
      const english = readFileSync(join(dir, file), 'utf8')
      const french = readFileSync(join(dir, 'fr', file), 'utf8')
      const services = (text: string) =>
        /^services:\n((?:\s+- .*\n)+)/m.exec(text)?.[1].trim().split('\n').length ?? 0
      expect(`${file}: ${services(french)}`).toBe(`${file}: ${services(english)}`)
      expect(french).toContain('## Présentation du projet')
      expect(french).not.toContain('## Project Overview')
    }
  })

  it('name every before and after pair in French', () => {
    for (const file of published) {
      const english = readFileSync(join(dir, file), 'utf8')
      const french = readFileSync(join(dir, 'fr', file), 'utf8')
      const pairs = english.match(/^\s+- label: /gm)?.length ?? 0
      const labels = /^beforeAfterLabels:\n((?:\s+- .*\n)+)/m.exec(french)?.[1].trim().split('\n')
      expect(`${file}: ${labels?.length ?? 0}`).toBe(`${file}: ${pairs}`)
    }
  })
})
