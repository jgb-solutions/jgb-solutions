import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'bun:test'
import { OFFERED_SERVICES } from '@/lib/services'
import { shareImagePath, shareLinks } from '@/lib/share'

const root = fileURLToPath(new URL('../..', import.meta.url))
const projectsDir = join(root, 'content/projects')

/** Every page in the sitemap, read from the real content (tests mock content-collections). */
const pages = [
  '/',
  '/services',
  '/products',
  '/projects',
  '/about',
  '/privacy',
  ...OFFERED_SERVICES.map(service => `/services/${service.slug}`),
  ...readdirSync(projectsDir)
    .filter(file => file.endsWith('.mdx'))
    .filter(file => !/^draft:\s*true/m.test(readFileSync(join(projectsDir, file), 'utf8')))
    .map(file => `/projects/${file.replace(/\.mdx$/, '')}`),
]

describe('French share images', () => {
  it('exist for every page (run bun run share-images --locale fr)', () => {
    const missing = pages.filter(
      path => !existsSync(join(root, 'public', shareImagePath(path, 'fr')))
    )
    expect(missing).toEqual([])
  })

  it('live under /og/fr/', () => {
    expect(shareImagePath('/', 'fr')).toBe('/og/fr/home.jpg')
    expect(shareImagePath('/projects/musivo', 'fr')).toBe('/og/fr/projects-musivo.jpg')
  })
})

describe('French share links', () => {
  it('share the French page and its French card', () => {
    const links = shareLinks('/projects/musivo', 'Musivo', 'fr')
    for (const { href } of links) {
      expect(href).toContain(encodeURIComponent('https://jgb.solutions/fr/realisations/musivo'))
    }
    expect(links.find(link => link.network === 'pinterest')?.href).toContain(
      encodeURIComponent('https://jgb.solutions/og/fr/projects-musivo.jpg')
    )
    expect(links.find(link => link.network === 'email')?.label).toBe('Courriel')
  })
})
