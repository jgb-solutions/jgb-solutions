import { Link, createFileRoute, notFound, redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { allFrenchProjectPages, allProjectPages } from 'content-collections'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import type { Locale } from '@/lib/i18n'
import { Container, SectionLabel, Sweep, buttonStyles } from '@/components/site/section'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { LOCALES, defineCopy, useLocale } from '@/lib/i18n'
import { PRODUCT_SLUGS, productKind } from '@/lib/products'
import { projectsFor } from '@/lib/projects'
import { appCategory, hasStoreLink, storeLinks } from '@/lib/app-stores'
import { clientProjectJsonLd, createPageSEO, mobileAppJsonLd, productJsonLd } from '@/lib/seo'
import { ResponsiveImage } from '@/components/responsive-image'
import { PlatformChips, StoreBadges } from '@/components/app-stores'
import { BeforeAfter } from '@/components/before-after'

const copy = defineCopy({
  en: {
    pageTitle: (name: string) => `${name} - Work | JGB Solutions`,
    work: 'Work',
    allWork: 'All work',
    ourProduct: (category: string) => `Our product · ${category}`,
    madeBy: 'Made by',
    client: 'Client',
    year: 'Year',
    visitSite: 'Visit the site',
    getApp: 'Get the app',
    homePage: (name: string) => `${name} home page`,
    servicesAndTools: 'Services and tools',
    wantThis: 'Want something like this?',
    startProject: 'Start a project',
    screenshots: 'Screenshots',
    screenshot: (name: string, n: number) => `${name} screenshot ${n}`,
    nextProject: 'Next project',
    nextProjectLabel: (name: string) => `Next project: ${name}`,
  },
  fr: {
    pageTitle: (name: string) => `${name} - Réalisations | JGB Solutions`,
    work: 'Réalisations',
    allWork: 'Toutes les réalisations',
    ourProduct: (category: string) => `Notre produit · ${category}`,
    madeBy: 'Réalisé par',
    client: 'Client',
    year: 'Année',
    visitSite: 'Visiter le site',
    getApp: 'Télécharger l’application',
    homePage: (name: string) => `Page d’accueil de ${name}`,
    servicesAndTools: 'Services et outils',
    wantThis: 'Envie d’un projet semblable ?',
    startProject: 'Démarrer un projet',
    screenshots: 'Captures d’écran',
    screenshot: (name: string, n: number) => `Capture d’écran ${n} de ${name}`,
    nextProject: 'Projet suivant',
    nextProjectLabel: (name: string) => `Projet suivant : ${name}`,
  },
})

const getProject = createServerFn({ method: 'GET' })
  .validator((input: { slug: string; locale: Locale }) => ({
    slug: input.slug,
    locale: LOCALES.includes(input.locale) ? input.locale : 'en',
  }))
  .handler(({ data: { slug, locale } }) => {
    const ordered = [...projectsFor(locale)].sort((a, b) => a.order - b.order)
    const index = ordered.findIndex(p => p.slug === slug)
    // The page's write-up (its HTML) is read here, on the server only. The French page lays
    // the French write-up over the English project (images, links and dates stay).
    const english = allProjectPages.find(p => p.slug === slug)
    const french = locale === 'fr' ? allFrenchProjectPages.find(p => p.slug === slug) : undefined
    const project =
      english && french
        ? {
            ...english,
            category: french.category,
            description: french.description,
            summary: french.summary ?? english.summary,
            services: french.services ?? english.services,
            html: french.html,
            beforeAfter: english.beforeAfter?.map((pair, i) => ({
              ...pair,
              label: french.beforeAfterLabels?.[i] ?? pair.label,
            })),
          }
        : english
    if (index === -1 || !project) throw notFound()
    const next = ordered[(index + 1) % ordered.length]
    return {
      project,
      isProduct: PRODUCT_SLUGS.includes(slug),
      next:
        next.slug === slug
          ? null
          : { slug: next.slug, title: next.title, category: next.category, image: next.image },
    }
  })

/** Projects that were renamed: their old slug moves to the new page for good. */
const RENAMED: Record<string, string> = { mp3pam: 'musivo', allflix: 'cinetta' }

export const Route = createFileRoute('/projects/$slug')({
  beforeLoad: ({ params }) => {
    const slug = RENAMED[params.slug]
    if (slug) throw redirect({ to: '/projects/$slug', params: { slug }, statusCode: 301 })
  },
  loader: ({ params, context }) =>
    getProject({ data: { slug: params.slug, locale: context.locale } }),
  head: ({ loaderData, match: { context } }) => {
    if (!loaderData) return {}
    const { locale } = context
    const t = copy[locale]
    const { project } = loaderData
    const kind = productKind(project.slug)
    return createPageSEO({
      title: t.pageTitle(project.title),
      description: project.description,
      type: 'article',
      path: `/projects/${project.slug}`,
      locale,
      breadcrumbs: [
        { name: t.work, path: '/projects' },
        { name: project.title, path: `/projects/${project.slug}` },
      ],
      jsonLd: [
        kind ? productJsonLd(project, kind, locale) : clientProjectJsonLd(project, locale),
        ...mobileAppJsonLd(project, storeLinks(project.slug), appCategory(project.slug)),
      ],
    })
  },
  component: ProjectDetailPage,
})

const proseClasses =
  'prose prose-lg max-w-none prose-headings:font-display prose-headings:font-bold prose-headings:tracking-tight prose-h2:mt-12 prose-h2:text-3xl prose-p:text-muted-ink prose-li:text-muted-ink prose-strong:text-ink prose-a:text-brand-strong prose-img:border prose-img:border-ink/10'

function ProjectDetailPage() {
  const { project, isProduct, next } = Route.useLoaderData()
  const t = copy[useLocale()]
  const label = isProduct ? t.ourProduct(project.category) : project.category
  const stores = storeLinks(project.slug)

  const details = [
    { term: isProduct ? t.madeBy : t.client, value: project.client },
    { term: t.year, value: project.year },
  ].filter((detail): detail is { term: string; value: string } => Boolean(detail.value))

  return (
    <div className='flex min-h-screen flex-col'>
      <SiteHeader />
      <main id='main' className='flex-1'>
        <section className='bg-ink py-16 text-paper md:py-20'>
          <Container className='flex flex-col items-start gap-6'>
            <Link
              to='/projects'
              className='inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-muted-paper hover:text-brand'
            >
              <ArrowLeft className='h-3.5 w-3.5' aria-hidden /> {t.allWork}
            </Link>
            <SectionLabel className='text-brand opacity-100'>{label}</SectionLabel>
            <h1 className='max-w-4xl font-display text-5xl font-extrabold leading-[0.98] tracking-tight text-balance sm:text-6xl lg:text-7xl'>
              {project.title}
            </h1>
            <PlatformChips links={stores} className='text-muted-paper' />
            <p className='max-w-2xl text-lg leading-relaxed text-muted-paper md:text-xl'>
              {project.description}
            </p>
            {project.url && (
              <a
                href={project.url}
                target='_blank'
                rel='noopener noreferrer'
                className={buttonStyles('brand')}
              >
                <Sweep>
                  {t.visitSite} <ArrowUpRight className='h-4 w-4' aria-hidden />
                </Sweep>
              </a>
            )}
            {hasStoreLink(stores) && (
              <div className='space-y-3'>
                {/* Owner, 2026-11-28: "Get the app" above the badge, in the section's own text colour
                    (white on the dark hero, black on a light one) and big enough to read at a glance. */}
                <p className='font-display text-lg font-semibold'>{t.getApp}</p>
                <StoreBadges links={stores} dark />
              </div>
            )}
          </Container>
        </section>

        <Container className='-mt-px pt-12 md:pt-16'>
          <div className='aspect-[16/10] overflow-hidden border border-ink/10 bg-mist'>
            <ResponsiveImage
              src={project.image || '/placeholder.svg'}
              sizes='(min-width: 1280px) 1280px, 100vw'
              fetchPriority='high'
              alt={t.homePage(project.title)}
              className='h-full w-full object-cover object-top'
            />
          </div>
        </Container>

        <Container className='grid grid-cols-1 gap-12 py-12 md:py-16 lg:grid-cols-[1fr_18rem] lg:gap-16'>
          {/* Our own write-up, compiled to HTML at build time (content-collections.ts) */}
          <article className={proseClasses} dangerouslySetInnerHTML={{ __html: project.html }} />

          <aside className='flex flex-col gap-8 lg:sticky lg:top-28 lg:self-start'>
            {details.length > 0 && (
              <dl className='flex flex-col gap-5 border-t-4 border-brand pt-6'>
                {details.map(detail => (
                  <div key={detail.term} className='flex flex-col gap-1'>
                    <dt className='font-mono text-xs uppercase tracking-[0.2em] text-muted-ink'>
                      {detail.term}
                    </dt>
                    <dd className='font-display text-lg font-semibold'>{detail.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {project.services && project.services.length > 0 && (
              <div className='flex flex-col gap-3'>
                <p className='font-mono text-xs uppercase tracking-[0.2em] text-muted-ink'>
                  {t.servicesAndTools}
                </p>
                <ul className='flex flex-wrap gap-2'>
                  {project.services.map(service => (
                    <li key={service} className='border border-ink/15 px-2.5 py-1 text-sm'>
                      {service}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className='flex flex-col gap-3 bg-mist p-6'>
              <p className='font-display text-lg font-bold'>{t.wantThis}</p>
              <a href='#contact' className={buttonStyles('ink', 'self-start')}>
                <Sweep>{t.startProject}</Sweep>
              </a>
            </div>
          </aside>
        </Container>

        {project.beforeAfter && project.beforeAfter.length > 0 && (
          <BeforeAfter name={project.title} pairs={project.beforeAfter} />
        )}

        {project.gallery && project.gallery.length > 0 && (
          <section className='bg-mist py-16 md:py-20'>
            <Container className='flex flex-col gap-8'>
              <h2 className='font-display text-3xl font-extrabold tracking-tight'>
                {t.screenshots}
              </h2>
              <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                {project.gallery.map((image, i) => (
                  <div key={image} className='overflow-hidden border border-ink/10 bg-paper'>
                    <ResponsiveImage
                      src={image}
                      sizes='(min-width: 1280px) 640px, (min-width: 768px) 50vw, 100vw'
                      alt={t.screenshot(project.title, i + 1)}
                      loading='lazy'
                      className='h-auto w-full'
                    />
                  </div>
                ))}
              </div>
            </Container>
          </section>
        )}

        {next && (
          <Link
            to='/projects/$slug'
            params={{ slug: next.slug }}
            className='group block border-t border-ink/10 bg-paper'
            aria-label={t.nextProjectLabel(next.title)}
          >
            <Container className='flex items-center justify-between gap-6 py-12'>
              <div className='flex flex-col gap-2'>
                <span className='font-mono text-xs uppercase tracking-[0.2em] text-brand-strong'>
                  {t.nextProject}
                </span>
                <span className='font-display text-3xl font-extrabold tracking-tight group-hover:text-brand-strong md:text-5xl'>
                  {next.title}
                </span>
              </div>
              <ArrowRight
                className='h-8 w-8 shrink-0 transition-transform group-hover:translate-x-2'
                aria-hidden
              />
            </Container>
          </Link>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
