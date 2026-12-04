import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'bun:test'
import { DICTIONARIES, frenchTypography, localeOfPath, localizePath, stripLocale } from '@/lib/i18n'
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
  it('maps pages to their French addresses and back', () => {
    expect(localizePath('/', 'fr')).toBe('/fr')
    expect(localizePath('/about', 'fr')).toBe('/fr/about')
    expect(localizePath('/fr/about', 'en')).toBe('/about')
    expect(localizePath('/projects?show=products', 'fr')).toBe('/fr/projects?show=products')
    expect(stripLocale('/fr')).toBe('/')
    expect(localeOfPath('/fr/services/shopify')).toBe('fr')
    expect(localeOfPath('/french-page')).toBe('en')
    expect(localeOfPath('/')).toBe('en')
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
})
