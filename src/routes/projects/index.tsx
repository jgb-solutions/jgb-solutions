import { Link, createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions'
import type { Locale } from '@/lib/i18n'
import { ProjectCard } from '@/components/project-card'
import { Container, SectionLabel } from '@/components/site/section'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { LOCALES, defineCopy, useLocale } from '@/lib/i18n'
import { PRODUCT_SLUGS, SITE_SLUG } from '@/lib/products'
import { projectsFor } from '@/lib/projects'
import { createPageSEO } from '@/lib/seo'
import { cn } from '@/lib/utils'

const copy = defineCopy({
  en: {
    title: 'Work - Websites, Apps and Products | JGB Solutions',
    description:
      'Websites and apps JGB Solutions has built for clients, and the products we build and run ourselves.',
    label: 'Work',
    headingStart: "Websites and apps we've",
    headingHighlight: 'built',
    intro:
      'Sites for businesses, organizations and creators, and the products we build and run ourselves.',
    filter: 'Filter work',
    filters: { all: 'All work', clients: 'Client work', products: 'Our products' },
  },
  fr: {
    title: 'Réalisations - Sites web, applications et produits | JGB Solutions',
    description:
      'Les sites web et les applications que JGB Solutions a réalisés pour ses clients, et les produits que nous créons et exploitons nous-mêmes.',
    label: 'Réalisations',
    headingStart: 'Des sites web et des applications que nous avons',
    headingHighlight: 'réalisés',
    intro:
      'Des sites pour des entreprises, des organismes et des créateurs, et les produits que nous créons et exploitons nous-mêmes.',
    filter: 'Filtrer les réalisations',
    filters: { all: 'Tout', clients: 'Projets clients', products: 'Nos produits' },
  },
})

const FILTERS = ['all', 'clients', 'products'] as const

const SHOW = ['all', 'clients', 'products'] as const
type Show = (typeof SHOW)[number]

/** ?show= filter. A plain function, not a Zod schema, so Zod stays out of the browser bundle. */
function validateProjectsSearch(search: Record<string, unknown>): { show?: Show } {
  const show = SHOW.find(value => value === search.show)
  return { show }
}

// Static server function: run while prerendering and saved as JSON next to the pages, so moving
// between pages in the browser reads a file from the CDN instead of calling a server (the site
// is fully static). staticFunctionMiddleware must be the last middleware.
const getProjects = createServerFn({ method: 'GET' })
  .middleware([staticFunctionMiddleware])
  .validator((locale: Locale): Locale => (LOCALES.includes(locale) ? locale : 'en'))
  .handler(({ data: locale }) => {
    const projects = [...projectsFor(locale)]
      .sort((a, b) => a.order - b.order)
      .map(project => ({
        slug: project.slug,
        title: project.title,
        category: project.category,
        year: project.year,
        image: project.image,
        isProduct: PRODUCT_SLUGS.includes(project.slug),
        // This site's own write-up is neither client work nor a product: "All work" only
        isClientWork: !PRODUCT_SLUGS.includes(project.slug) && project.slug !== SITE_SLUG,
      }))
    return { projects }
  })

export const Route = createFileRoute('/projects/')({
  validateSearch: validateProjectsSearch,
  loader: ({ context }) => getProjects({ data: context.locale }),
  head: ({ match: { context } }) => {
    const t = copy[context.locale]
    return createPageSEO({
      title: t.title,
      description: t.description,
      path: '/projects',
      locale: context.locale,
      breadcrumbs: [{ name: t.label, path: '/projects' }],
    })
  },
  component: ProjectsPage,
})

function ProjectsPage() {
  const { projects } = Route.useLoaderData()
  const { show = 'all' } = Route.useSearch()
  const t = copy[useLocale()]

  const visible = projects.filter(project =>
    show === 'all' ? true : show === 'products' ? project.isProduct : project.isClientWork
  )

  return (
    <div className='flex min-h-screen flex-col'>
      <SiteHeader />
      <main id='main' className='flex-1'>
        <section className='bg-ink py-16 text-paper md:py-24'>
          <Container className='flex flex-col gap-6'>
            <SectionLabel className='text-brand opacity-100'>{t.label}</SectionLabel>
            <h1 className='max-w-4xl font-display text-5xl font-extrabold leading-[0.98] tracking-tight text-balance sm:text-6xl lg:text-7xl'>
              {t.headingStart} <span className='text-brand'>{t.headingHighlight}</span>.
            </h1>
            <p className='max-w-2xl text-lg leading-relaxed text-muted-paper md:text-xl'>
              {t.intro}
            </p>
          </Container>
        </section>

        <Container className='flex flex-col gap-10 py-14 md:py-20'>
          <nav aria-label={t.filter} className='flex flex-wrap gap-2'>
            {FILTERS.map(filter => (
              <Link
                key={filter}
                to='/projects'
                search={filter === 'all' ? {} : { show: filter }}
                aria-current={filter === show ? 'page' : undefined}
                className={cn(
                  'border-2 px-4 py-2 font-display text-sm font-bold uppercase tracking-wider transition-colors',
                  filter === show
                    ? 'border-ink bg-ink text-paper'
                    : 'border-ink/15 hover:border-ink'
                )}
              >
                {t.filters[filter]}
              </Link>
            ))}
          </nav>

          <div className='grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3'>
            {visible.map(project => (
              <ProjectCard key={project.slug} project={project} isProduct={project.isProduct} />
            ))}
          </div>
        </Container>
      </main>
      <SiteFooter />
    </div>
  )
}
