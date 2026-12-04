import { allFrenchProjects, allProjects } from 'content-collections'
import type { Locale } from '@/lib/i18n'

/** Projects shown on the site: drafts (unfinished write-ups) are left out everywhere, sitemap included. */
export const publishedProjects = allProjects.filter(project => !project.draft)

export type Project = (typeof publishedProjects)[number]

let frenchProjects: Array<Project> | undefined

/**
 * Published projects in a language. French ones are the English project with the French
 * write-up's text (category, description, summary, overview) laid over it; a project without a
 * French write-up keeps its English text (src/lib/projects.test.ts makes sure there's none).
 */
export function projectsFor(locale: Locale): Array<Project> {
  if (locale === 'en') return publishedProjects
  frenchProjects ??= publishedProjects.map(project => {
    const fr = allFrenchProjects.find(p => p.slug === project.slug)
    if (!fr) return project
    return {
      ...project,
      category: fr.category,
      description: fr.description,
      summary: fr.summary ?? project.summary,
      services: fr.services ?? project.services,
      overview: fr.overview,
    }
  })
  return frenchProjects
}
