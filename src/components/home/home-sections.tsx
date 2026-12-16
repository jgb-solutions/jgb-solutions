import { Link } from '@tanstack/react-router'
import { allPosts } from 'content-collections'
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react'
import type { SectionTone } from '@/components/site/section'
import type { Project } from '@/lib/projects'
import {
  Section,
  SectionHeading,
  Sweep,
  buttonStyles,
  isDark,
  mutedText,
} from '@/components/site/section'
import { PLAY_DEVELOPER_URL, playApps, playBadge } from '@/lib/app-stores'
import { defineCopy, useLocale } from '@/lib/i18n'
import { clientProjectsFor, productsFor } from '@/lib/products'
import { offeredServices } from '@/lib/services'
import { cn } from '@/lib/utils'
import { ResponsiveImage } from '@/components/responsive-image'
import { PlayTrademark } from '@/components/app-stores'

const copy = defineCopy({
  en: {
    servicesLabel: 'What we do',
    servicesTitle: 'Four services, one team',
    servicesIntro:
      'Every project gets the same care, from the first call to the updates after launch. Contact us for a quote.',
    learnMore: 'Learn more',
    learnMoreAbout: (service: string) => `Learn more about ${service}`,
    productsLabel: 'Our products',
    productsTitle: 'Apps and media we build and run',
    productsIntro:
      'Alongside client work, we make our own products. Building them keeps our skills sharp and gives clients proof that our work holds up in the real world.',
    allProducts: 'All products',
    visit: (name: string) => `Visit ${name}`,
    appsLabel: 'Our apps',
    appsTitle: 'Our apps are on Google Play',
    appsIntro:
      'The same products you can use on the web, now as Android apps. Free to install, made by the team that builds your website.',
    getOnGooglePlay: (name: string) => `Get the ${name} app on Google Play`,
    allApps: 'See all our apps on Google Play',
    workLabel: 'Client work',
    workTitle: 'Recent projects',
    workIntro: 'Websites for businesses, organizations and creators.',
    allWork: 'See all work',
    website: (name: string) => `${name} website`,
    insightsLabel: 'Insights',
    insightsTitle: 'From our notebook',
    allPosts: 'All posts',
  },
  fr: {
    servicesLabel: 'Ce que nous faisons',
    servicesTitle: 'Quatre services, une seule équipe',
    servicesIntro:
      'Chaque projet reçoit le même soin, du premier appel aux mises à jour après le lancement. Contactez-nous pour obtenir un devis.',
    learnMore: 'En savoir plus',
    learnMoreAbout: (service: string) => `En savoir plus : ${service}`,
    productsLabel: 'Nos produits',
    productsTitle: 'Des applications et des médias que nous créons et exploitons',
    productsIntro:
      'En parallèle de nos projets clients, nous créons nos propres produits. Ils entretiennent notre savoir-faire et prouvent à nos clients que notre travail tient la route en conditions réelles.',
    allProducts: 'Tous les produits',
    visit: (name: string) => `Visiter ${name}`,
    appsLabel: 'Nos applications',
    appsTitle: 'Nos applications sont sur Google Play',
    appsIntro:
      'Les mêmes produits que vous utilisez sur le web, maintenant en applications Android. Gratuites à installer, créées par l’équipe qui réalise votre site web.',
    getOnGooglePlay: (name: string) => `Téléchargez l’application ${name} sur Google Play`,
    allApps: 'Voir toutes nos applications sur Google Play',
    workLabel: 'Projets clients',
    workTitle: 'Projets récents',
    workIntro: 'Des sites web pour des entreprises, des organismes et des créateurs.',
    allWork: 'Toutes nos réalisations',
    website: (name: string) => `Site web ${name}`,
    insightsLabel: 'Articles',
    insightsTitle: 'Tirés de notre carnet',
    allPosts: 'Tous les articles',
  },
})

export function HomeServices({ tone }: { tone: SectionTone }) {
  const locale = useLocale()
  const t = copy[locale]
  return (
    <Section tone={tone} id='services' containerClassName='flex flex-col gap-12'>
      <SectionHeading
        tone={tone}
        label={t.servicesLabel}
        title={t.servicesTitle}
        intro={t.servicesIntro}
      />
      <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
        {offeredServices(locale).map(service => {
          const Icon = service.icon
          return (
            <article
              key={service.slug}
              className={cn(
                'flex flex-col gap-5 border p-8',
                isDark(tone) ? 'border-ink-line bg-ink-soft' : 'border-ink/10 bg-paper'
              )}
            >
              <span className='flex h-12 w-12 items-center justify-center bg-brand text-ink'>
                <Icon className='h-6 w-6' aria-hidden />
              </span>
              <h3 className='font-display text-2xl font-bold leading-snug'>
                <Link
                  to='/services/$slug'
                  params={{ slug: service.slug }}
                  className='hover:text-brand-strong'
                >
                  {service.title}
                </Link>
              </h3>
              <p className={cn('leading-relaxed', mutedText[tone])}>{service.description}</p>
              <ul className='mt-auto flex flex-col gap-2.5 border-t border-current/10 pt-5 text-sm'>
                {service.offerings.slice(0, 5).map(offering => (
                  <li key={offering} className='flex items-start gap-2.5'>
                    <Check className='mt-0.5 h-4 w-4 shrink-0 text-brand-strong' aria-hidden />
                    {offering}
                  </li>
                ))}
              </ul>
              <Link
                to='/services/$slug'
                params={{ slug: service.slug }}
                className='inline-flex items-center gap-1.5 text-sm font-semibold text-brand-strong'
                aria-label={t.learnMoreAbout(service.title)}
              >
                {t.learnMore} <ArrowRight className='h-4 w-4' aria-hidden />
              </Link>
            </article>
          )
        })}
      </div>
    </Section>
  )
}

export function HomeProducts({ tone }: { tone: SectionTone }) {
  const t = copy[useLocale()]
  const products = productsFor(useLocale())
  if (products.length === 0) return null
  const [featured, ...rest] = products

  return (
    <Section tone={tone} id='products' containerClassName='flex flex-col gap-12'>
      <div className='flex flex-col justify-between gap-6 md:flex-row md:items-end'>
        <SectionHeading
          tone={tone}
          label={t.productsLabel}
          title={t.productsTitle}
          intro={t.productsIntro}
        />
        <Link
          to='/products'
          className={buttonStyles(
            isDark(tone) ? 'paper' : 'outline',
            'shrink-0 self-start md:self-auto'
          )}
        >
          <Sweep>
            {t.allProducts} <ArrowRight className='h-4 w-4' />
          </Sweep>
        </Link>
      </div>
      <div className='flex flex-col gap-6'>
        {/* The featured product (FEATURED_PRODUCT) comes first, in a full-width card; the others in a grid of three */}
        <ProductCard product={featured} tone={tone} featured />
        <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
          {rest.map(product => (
            <ProductCard key={product.slug} product={product} tone={tone} />
          ))}
        </div>
      </div>
    </Section>
  )
}

function ProductCard({
  product,
  tone,
  featured = false,
}: {
  product: Project
  tone: SectionTone
  featured?: boolean
}) {
  const t = copy[useLocale()]
  return (
    <article
      className={cn(
        'group flex flex-col border',
        featured && 'lg:grid lg:grid-cols-2',
        isDark(tone) ? 'border-ink-line bg-ink-soft' : 'border-ink/10 bg-paper'
      )}
    >
      <Link
        to='/projects/$slug'
        params={{ slug: product.slug }}
        className='block aspect-[4/3] overflow-hidden'
        tabIndex={-1}
        aria-hidden
      >
        <ResponsiveImage
          src={product.image}
          sizes={
            featured
              ? '(min-width: 1024px) 50vw, 100vw'
              : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'
          }
          alt=''
          loading='lazy'
          className='h-full w-full object-cover object-top transition-transform duration-500 motion-safe:group-hover:scale-105'
        />
      </Link>
      <div
        className={cn(
          'flex flex-1 flex-col gap-3',
          featured ? 'p-8 lg:justify-center lg:p-12' : 'p-5'
        )}
      >
        <p className={cn('font-mono text-[11px] uppercase tracking-[0.2em]', mutedText[tone])}>
          {product.category}
        </p>
        <h3 className={cn('font-display font-bold', featured ? 'text-3xl' : 'text-xl')}>
          <Link
            to='/projects/$slug'
            params={{ slug: product.slug }}
            className='hover:text-brand-strong'
          >
            {product.title}
          </Link>
        </h3>
        {featured && (
          <p className={cn('leading-relaxed', mutedText[tone])}>{product.description}</p>
        )}
        {product.url && (
          <a
            href={product.url}
            target='_blank'
            rel='noopener noreferrer'
            className={cn(
              'inline-flex items-center gap-1.5 pt-2 text-sm font-semibold',
              !featured && 'mt-auto',
              isDark(tone) ? 'text-brand' : 'text-brand-strong'
            )}
          >
            {t.visit(product.title)} <ArrowUpRight className='h-4 w-4' aria-hidden />
          </a>
        )}
      </div>
    </article>
  )
}

/**
 * Our mobile apps that are live on Google Play, read from the products feed (a new app appears by
 * itself). Each card opens the app's project page; its Google Play badge sits above the card's
 * stretched link so it opens the store page.
 */
export function HomeApps({ tone }: { tone: SectionTone }) {
  const locale = useLocale()
  const t = copy[locale]
  const apps = playApps(locale)
  const badge = playBadge(locale)
  if (apps.length === 0) return null
  const projectSlugs = new Set(productsFor(locale).map(project => project.slug))

  return (
    <Section tone={tone} id='apps' containerClassName='flex flex-col gap-12'>
      <div className='flex flex-col justify-between gap-6 md:flex-row md:items-end'>
        <SectionHeading tone={tone} label={t.appsLabel} title={t.appsTitle} intro={t.appsIntro} />
        <a
          href={PLAY_DEVELOPER_URL}
          target='_blank'
          rel='noopener noreferrer'
          className={buttonStyles(
            isDark(tone) ? 'paper' : 'outline',
            'shrink-0 self-start md:self-auto'
          )}
        >
          <Sweep>
            {t.allApps} <ArrowUpRight className='h-4 w-4' aria-hidden />
          </Sweep>
        </a>
      </div>
      <ul className='grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-5'>
        {apps.map(app => (
          <li
            key={app.id}
            className={cn(
              'group relative flex flex-col items-start gap-3 border p-4 last:odd:col-span-2 sm:gap-4 sm:p-6 lg:last:odd:col-span-1',
              isDark(tone) ? 'border-ink-line bg-ink-soft' : 'border-ink/10 bg-paper'
            )}
          >
            <img
              src={app.icon}
              alt=''
              width={64}
              height={64}
              loading='lazy'
              className='h-12 w-12 rounded-xl sm:h-16 sm:w-16 sm:rounded-2xl'
            />
            <div className='flex flex-col gap-1.5'>
              <h3 className='font-display text-lg font-bold sm:text-xl'>
                {projectSlugs.has(app.product) ? (
                  <Link
                    to='/projects/$slug'
                    params={{ slug: app.product }}
                    className='after:absolute after:inset-0 group-hover:text-brand'
                  >
                    {app.name}
                  </Link>
                ) : (
                  <a
                    href={app.googlePlay}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='after:absolute after:inset-0 group-hover:text-brand'
                  >
                    {app.name}
                  </a>
                )}
              </h3>
              <p className={cn('text-balance text-sm leading-relaxed', mutedText[tone])}>
                {app.tagline}
              </p>
            </div>
            <a
              href={app.googlePlay}
              target='_blank'
              rel='noopener noreferrer'
              aria-label={t.getOnGooglePlay(app.name)}
              className='relative z-10 mt-auto inline-block pt-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current'
            >
              <img
                src={badge.src}
                alt=''
                width={badge.width}
                height={badge.height}
                loading='lazy'
                className='h-auto w-full max-w-36 sm:h-12 sm:w-auto sm:max-w-none'
              />
            </a>
          </li>
        ))}
      </ul>
      <PlayTrademark className={cn('text-xs', mutedText[tone])} />
    </Section>
  )
}

export function HomeWork({ tone }: { tone: SectionTone }) {
  const locale = useLocale()
  const t = copy[locale]
  const work = clientProjectsFor(locale).slice(0, 4)
  if (work.length === 0) return null

  return (
    <Section tone={tone} id='work' containerClassName='flex flex-col gap-12'>
      <div className='flex flex-col justify-between gap-6 md:flex-row md:items-end'>
        <SectionHeading tone={tone} label={t.workLabel} title={t.workTitle} intro={t.workIntro} />
        <Link
          to='/projects'
          className={buttonStyles('outline', 'shrink-0 self-start md:self-auto')}
        >
          <Sweep>
            {t.allWork} <ArrowRight className='h-4 w-4' />
          </Sweep>
        </Link>
      </div>
      <div className='grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2'>
        {work.map(project => (
          <Link
            key={project.slug}
            to='/projects/$slug'
            params={{ slug: project.slug }}
            className='group flex flex-col gap-4'
          >
            <div className='aspect-[4/3] overflow-hidden border border-ink/10'>
              <ResponsiveImage
                src={project.image}
                sizes='(min-width: 768px) 50vw, 100vw'
                alt={t.website(project.title)}
                loading='lazy'
                className='h-full w-full object-cover object-top transition-transform duration-500 motion-safe:group-hover:scale-105'
              />
            </div>
            <div className='flex items-baseline justify-between gap-4'>
              <h3 className='font-display text-2xl font-bold group-hover:text-brand-strong'>
                {project.title}
              </h3>
              <p className={cn('shrink-0 font-mono text-xs', mutedText[tone])}>
                {[project.category, project.year].filter(Boolean).join(' · ')}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  )
}

export function HomeInsights({ tone }: { tone: SectionTone }) {
  const t = copy[useLocale()]
  const posts = [...allPosts]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3)
  if (posts.length === 0) return null

  return (
    <Section tone={tone} id='insights' containerClassName='flex flex-col gap-12'>
      <div className='flex flex-col justify-between gap-6 md:flex-row md:items-end'>
        <SectionHeading tone={tone} label={t.insightsLabel} title={t.insightsTitle} />
        <Link to='/posts' className={buttonStyles('outline', 'shrink-0 self-start md:self-auto')}>
          <Sweep>
            {t.allPosts} <ArrowRight className='h-4 w-4' />
          </Sweep>
        </Link>
      </div>
      <div className='grid grid-cols-1 gap-6 md:grid-cols-3'>
        {posts.map(post => (
          <Link
            key={post.slug}
            to='/posts/$slug'
            params={{ slug: post.slug }}
            className='group flex flex-col gap-3 border-t-4 border-brand pt-5'
          >
            <p className={cn('font-mono text-xs uppercase tracking-[0.15em]', mutedText[tone])}>
              {post.category} · {post.readTime}
            </p>
            <h3 className='font-display text-2xl font-bold leading-snug group-hover:text-brand-strong'>
              {post.title}
            </h3>
          </Link>
        ))}
      </div>
    </Section>
  )
}

export { copy as homeCopy }
