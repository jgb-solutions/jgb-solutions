import { Link } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useCallback } from 'react'
import type { CSSProperties, PointerEvent, ReactNode } from 'react'
import type { Project } from '@/lib/projects'
import { Container, SectionLabel, buttonStyles } from '@/components/site/section'
import { homeCopy } from '@/components/home/home-sections'
import { useTilt } from '@/components/home/tilt'
import { processCopy } from '@/components/site/process-section'
import { PlayTrademark } from '@/components/app-stores'
import { ResponsiveImage } from '@/components/responsive-image'
import { PLAY_DEVELOPER_URL, playApps, playBadge } from '@/lib/app-stores'
import { useLocale } from '@/lib/i18n'
import { clientProjectsFor, productsFor } from '@/lib/products'
import { offeredServices } from '@/lib/services'
import { cn } from '@/lib/utils'

/*
 * Homepage option 2, "Studio" (owner, 2026-12-15: "give me 2 homepage options with the new hero.
 * Be creative."). After the black-and-orange hero the page opens up into a light, editorial
 * studio: a giant line of type slides with the scroll, services sit in a bento grid lit by the
 * pointer, products stack like a deck as you scroll, project shots drift inside their frames, and
 * the apps circle on a ring that turns with the scroll. Motion follows the scroll (CSS
 * scroll-driven animations, see "Homepage option 2" in globals.css) or the pointer, so nothing
 * moves on its own; reduced motion and browsers without scroll-driven animations get the same
 * page, still.
 */

function Heading({
  label,
  title,
  intro,
  action,
  dark = false,
}: {
  label: string
  title: string
  intro?: string
  action?: ReactNode
  dark?: boolean
}) {
  return (
    <div className='flex flex-col justify-between gap-6 md:flex-row md:items-end'>
      <div className='flex max-w-3xl flex-col gap-4'>
        <SectionLabel className='opacity-100'>{label}</SectionLabel>
        <h2 className='font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-balance md:text-6xl'>
          {title}
        </h2>
        {intro && (
          <p
            className={cn(
              'max-w-2xl text-lg leading-relaxed',
              dark ? 'text-muted-paper' : 'text-muted-ink'
            )}
          >
            {intro}
          </p>
        )}
      </div>
      {action}
    </div>
  )
}

/** A giant line of our service names that slides sideways with the scroll (decoration). */
export function StudioTicker() {
  const names = offeredServices(useLocale()).map(service => service.title)
  const line = [...names, ...names, ...names]
  return (
    <div aria-hidden className='overflow-hidden border-y border-ink bg-brand py-5 text-ink md:py-7'>
      <p className='studio-ticker flex w-max items-center gap-8 font-display text-5xl font-extrabold tracking-tight whitespace-nowrap md:gap-12 md:text-8xl'>
        {line.map((name, i) => (
          <span key={i} className='flex items-center gap-8 md:gap-12'>
            <span className={i % 2 ? 'studio-outline' : undefined}>{name}</span>
            <span className='inline-block h-4 w-4 rotate-45 bg-ink md:h-6 md:w-6' />
          </span>
        ))}
      </p>
    </div>
  )
}

/** Sets --sx, --sy on the card under the pointer, for the spotlight in `.studio-spot`. */
function useSpotlight() {
  return useCallback((event: PointerEvent<HTMLElement>) => {
    const el = event.currentTarget
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--sx', `${event.clientX - rect.left}px`)
    el.style.setProperty('--sy', `${event.clientY - rect.top}px`)
  }, [])
}

/** Services in a bento grid: the first one large, each lit by a spotlight that follows the pointer. */
export function StudioServices() {
  const locale = useLocale()
  const t = homeCopy[locale]
  const onPointerMove = useSpotlight()
  return (
    <section id='services' className='bg-paper py-20 text-ink md:py-28'>
      <Container className='flex flex-col gap-12'>
        <Heading label={t.servicesLabel} title={t.servicesTitle} intro={t.servicesIntro} />
        <div className='grid grid-cols-1 gap-4 md:grid-cols-6 md:gap-5'>
          {offeredServices(locale).map((service, index) => {
            const Icon = service.icon
            const big = index === 0
            return (
              <article
                key={service.slug}
                onPointerMove={onPointerMove}
                className={cn(
                  'studio-spot group relative isolate flex flex-col gap-5 overflow-hidden rounded-3xl bg-mist p-7 md:p-9',
                  big && 'md:col-span-4 md:row-span-2',
                  index === 1 && 'md:col-span-2',
                  index === 2 && 'md:col-span-2',
                  index === 3 && 'md:col-span-6 md:flex-row md:items-center md:gap-10'
                )}
              >
                <span
                  className={cn(
                    'flex shrink-0 items-center justify-center rounded-2xl bg-ink text-brand transition-transform duration-500 motion-safe:group-hover:-rotate-6',
                    big ? 'h-16 w-16' : 'h-12 w-12'
                  )}
                >
                  <Icon className={big ? 'h-8 w-8' : 'h-6 w-6'} aria-hidden />
                </span>
                <div className='flex flex-col gap-3'>
                  <h3
                    className={cn(
                      'font-display font-extrabold leading-tight tracking-tight',
                      big ? 'text-4xl md:text-6xl' : 'text-2xl md:text-3xl'
                    )}
                  >
                    <Link
                      to='/services/$slug'
                      params={{ slug: service.slug }}
                      aria-label={t.learnMoreAbout(service.title)}
                      className='after:absolute after:inset-0 after:z-10 focus-visible:outline-none after:focus-visible:rounded-3xl after:focus-visible:outline-2 after:focus-visible:outline-offset-2 after:focus-visible:outline-ink'
                    >
                      {service.title}
                    </Link>
                  </h3>
                  <p
                    className={cn(
                      'leading-relaxed text-muted-ink',
                      big ? 'max-w-xl text-lg' : 'text-base'
                    )}
                  >
                    {big || index === 3 ? service.description : service.shortDescription}
                  </p>
                </div>
                {big && (
                  <ul className='mt-auto flex flex-wrap gap-2'>
                    {service.offerings.slice(0, 5).map(offering => (
                      <li
                        key={offering}
                        className='rounded-full bg-paper px-3.5 py-1.5 text-sm font-medium'
                      >
                        {offering}
                      </li>
                    ))}
                  </ul>
                )}
                <span className='mt-auto inline-flex items-center gap-1.5 text-sm font-semibold md:ml-auto'>
                  {t.learnMore}
                  <ArrowRight
                    className='h-4 w-4 transition-transform group-hover:translate-x-1'
                    aria-hidden
                  />
                </span>
              </article>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

/**
 * Products: the first four stack like a deck as you scroll (each card sticks and shrinks back as
 * the next one slides over it); the rest follow in a compact grid.
 */
export function StudioProducts() {
  const locale = useLocale()
  const t = homeCopy[locale]
  const products = productsFor(locale)
  if (products.length === 0) return null
  const deck = products.slice(0, 4)
  const rest = products.slice(4)
  return (
    <section id='products' className='bg-ink py-20 text-paper md:py-28'>
      <Container className='flex flex-col gap-12'>
        <Heading
          dark
          label={t.productsLabel}
          title={t.productsTitle}
          intro={t.productsIntro}
          action={
            <Link
              to='/products'
              className={buttonStyles('paper', 'shrink-0 self-start md:self-auto')}
            >
              {t.allProducts} <ArrowRight className='h-4 w-4' />
            </Link>
          }
        />
        <ol className='flex flex-col gap-6'>
          {deck.map((product, index) => (
            <li
              key={product.slug}
              className='studio-deck-card sticky'
              style={
                { '--i': String(index), top: `calc(5.5rem + ${index} * 1.25rem)` } as CSSProperties
              }
            >
              <DeckCard product={product} visit={t.visit(product.title)} />
            </li>
          ))}
        </ol>
        {rest.length > 0 && (
          <ul className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            {rest.map(product => (
              <li key={product.slug}>
                <Link
                  to='/projects/$slug'
                  params={{ slug: product.slug }}
                  className='group flex items-center gap-4 rounded-2xl border border-ink-line bg-ink-soft p-3 pr-5 transition-colors hover:border-brand'
                >
                  <span className='block h-16 w-20 shrink-0 overflow-hidden rounded-xl'>
                    <ResponsiveImage
                      src={product.image}
                      sizes='5rem'
                      alt=''
                      loading='lazy'
                      className='h-full w-full object-cover object-top'
                    />
                  </span>
                  <span className='flex min-w-0 flex-col'>
                    <span className='font-display text-lg font-bold group-hover:text-brand'>
                      {product.title}
                    </span>
                    <span className='truncate text-xs text-muted-paper'>{product.category}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  )
}

function DeckCard({ product, visit }: { product: Project; visit: string }) {
  return (
    <article className='studio-deck grid overflow-hidden rounded-3xl bg-paper text-ink shadow-[0_-20px_50px_-20px_rgb(5_7_8/0.6)] md:grid-cols-[1.15fr_1fr]'>
      <Link
        to='/projects/$slug'
        params={{ slug: product.slug }}
        tabIndex={-1}
        aria-hidden
        className='block aspect-[16/10] overflow-hidden md:aspect-auto md:h-full md:min-h-[24rem]'
      >
        <ResponsiveImage
          src={product.image}
          sizes='(min-width: 768px) 55vw, 100vw'
          alt=''
          loading='lazy'
          className='h-full w-full object-cover object-top'
        />
      </Link>
      <div className='flex flex-col justify-center gap-4 p-7 md:p-12'>
        <p className='text-sm font-semibold text-brand-strong'>{product.category}</p>
        <h3 className='font-display text-3xl font-extrabold tracking-tight md:text-5xl'>
          <Link to='/projects/$slug' params={{ slug: product.slug }} className='hover:underline'>
            {product.title}
          </Link>
        </h3>
        <p className='leading-relaxed text-muted-ink'>{product.description}</p>
        {product.url && (
          <a
            href={product.url}
            target='_blank'
            rel='noopener noreferrer'
            className={buttonStyles('ink', 'mt-2 self-start')}
          >
            {visit} <ArrowUpRight className='h-4 w-4' aria-hidden />
          </a>
        )}
      </div>
    </article>
  )
}

/** Client work in a staggered two-column grid; each shot drifts inside its frame as you scroll. */
export function StudioWork() {
  const locale = useLocale()
  const t = homeCopy[locale]
  const work = clientProjectsFor(locale).slice(0, 4)
  if (work.length === 0) return null
  return (
    <section id='work' className='bg-paper py-20 text-ink md:py-28'>
      <Container className='flex flex-col gap-12'>
        <Heading
          label={t.workLabel}
          title={t.workTitle}
          intro={t.workIntro}
          action={
            <Link
              to='/projects'
              className={buttonStyles('outline', 'shrink-0 self-start md:self-auto')}
            >
              {t.allWork} <ArrowRight className='h-4 w-4' />
            </Link>
          }
        />
        <div className='grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 md:gap-y-20'>
          {work.map((project, index) => (
            <Link
              key={project.slug}
              to='/projects/$slug'
              params={{ slug: project.slug }}
              className={cn('group flex flex-col gap-5', index % 2 === 1 && 'md:mt-28')}
            >
              <div className='studio-frame aspect-[4/5] overflow-hidden rounded-3xl bg-mist md:aspect-[5/6]'>
                <ResponsiveImage
                  src={project.image}
                  sizes='(min-width: 768px) 50vw, 100vw'
                  alt={t.website(project.title)}
                  loading='lazy'
                  className='studio-drift h-full w-full object-cover object-top'
                />
              </div>
              <div className='flex items-baseline justify-between gap-4'>
                <h3 className='font-display text-3xl font-extrabold tracking-tight group-hover:underline'>
                  {project.title}
                </h3>
                <p className='shrink-0 text-sm text-muted-ink'>
                  {[project.category, project.year].filter(Boolean).join(', ')}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  )
}

/** The process: the heading stays put on large screens while the steps pass and fill a bar. */
export function StudioProcess() {
  const t = processCopy[useLocale()]
  return (
    <section id='process' className='bg-mist py-20 text-ink md:py-28'>
      <Container className='grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20'>
        <div className='lg:sticky lg:top-32 lg:self-start'>
          <Heading label={t.label} title={t.title} />
        </div>
        <ol className='studio-steps relative flex flex-col gap-6 pl-8'>
          <span aria-hidden className='absolute top-0 bottom-0 left-0 w-1 rounded-full bg-ink/10' />
          <span
            aria-hidden
            className='studio-steps-bar absolute top-0 bottom-0 left-0 w-1 rounded-full bg-brand-strong'
          />
          {t.steps.map((step, i) => (
            <li key={step.title} className='flex gap-6 rounded-3xl bg-paper p-7 md:p-9'>
              <span className='font-display text-5xl leading-none font-extrabold text-brand-strong md:text-6xl'>
                {i + 1}
              </span>
              <div className='flex flex-col gap-2'>
                <h3 className='font-display text-2xl font-bold'>{step.title}</h3>
                <p className='leading-relaxed text-muted-ink'>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}

/** Our Google Play apps: their icons circle a ring that turns with the scroll, beside the list. */
export function StudioApps() {
  const locale = useLocale()
  const t = homeCopy[locale]
  const apps = playApps(locale)
  const badge = playBadge(locale)
  const projectSlugs = new Set(productsFor(locale).map(project => project.slug))
  if (apps.length === 0) return null
  return (
    <section id='apps' className='overflow-hidden bg-ink py-20 text-paper md:py-28'>
      <Container className='flex flex-col gap-14'>
        <Heading
          dark
          label={t.appsLabel}
          title={t.appsTitle}
          intro={t.appsIntro}
          action={
            <a
              href={PLAY_DEVELOPER_URL}
              target='_blank'
              rel='noopener noreferrer'
              className={buttonStyles('paper', 'shrink-0 self-start md:self-auto')}
            >
              {t.allApps} <ArrowUpRight className='h-4 w-4' aria-hidden />
            </a>
          }
        />
        <div className='grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-16'>
          <div
            aria-hidden
            className='relative mx-auto aspect-square w-full max-w-[18rem] [container-type:inline-size] sm:max-w-[22rem] lg:max-w-none'
          >
            <div className='absolute inset-[18%] rounded-full bg-brand' />
            <div className='absolute inset-0 rounded-full border border-dashed border-ink-line' />
            <div className='studio-ring absolute inset-0'>
              {apps.map((app, index) => (
                <span
                  key={app.id}
                  className='absolute top-1/2 left-1/2 block h-14 w-14 sm:h-16 sm:w-16'
                  style={{
                    transform: `translate(-50%, -50%) rotate(${(index * 360) / apps.length}deg) translateY(-50cqi) rotate(${(-index * 360) / apps.length}deg)`,
                  }}
                >
                  <img
                    src={app.icon}
                    alt=''
                    width={64}
                    height={64}
                    loading='lazy'
                    className='studio-ring-icon h-full w-full rounded-2xl shadow-[0_12px_30px_-8px_rgb(0_0_0/0.6)]'
                  />
                </span>
              ))}
            </div>
          </div>
          <ul className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
            {apps.map(app => (
              <li key={app.id}>
                <AppRow
                  name={app.name}
                  tagline={app.tagline}
                  icon={app.icon}
                  playUrl={app.googlePlay}
                  projectSlug={projectSlugs.has(app.product) ? app.product : undefined}
                  badge={badge}
                  getLabel={t.getOnGooglePlay(app.name)}
                />
              </li>
            ))}
          </ul>
        </div>
        <PlayTrademark className='text-xs text-muted-paper' />
      </Container>
    </section>
  )
}

function AppRow({
  name,
  tagline,
  icon,
  playUrl,
  projectSlug,
  badge,
  getLabel,
}: {
  name: string
  tagline: string
  icon: string
  playUrl: string
  projectSlug?: string
  badge: { src: string; width: number; height: number }
  getLabel: string
}) {
  const tilt = useTilt(6)
  return (
    <div
      className='tilt group relative flex h-full flex-col gap-4 overflow-hidden rounded-3xl border border-ink-line bg-ink-soft p-5'
      {...tilt}
    >
      <div className='flex items-center gap-4'>
        <img
          src={icon}
          alt=''
          width={56}
          height={56}
          loading='lazy'
          className='h-14 w-14 shrink-0 rounded-2xl'
        />
        <div className='flex min-w-0 flex-col gap-1'>
          <h3 className='font-display text-xl font-bold'>
            {projectSlug ? (
              <Link
                to='/projects/$slug'
                params={{ slug: projectSlug }}
                className='after:absolute after:inset-0 group-hover:text-brand'
              >
                {name}
              </Link>
            ) : (
              <a
                href={playUrl}
                target='_blank'
                rel='noopener noreferrer'
                className='after:absolute after:inset-0 group-hover:text-brand'
              >
                {name}
              </a>
            )}
          </h3>
          <p className='text-sm leading-relaxed text-balance text-muted-paper'>{tagline}</p>
        </div>
      </div>
      <a
        href={playUrl}
        target='_blank'
        rel='noopener noreferrer'
        aria-label={getLabel}
        className='relative z-10 mt-auto inline-block self-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current'
      >
        <img
          src={badge.src}
          alt=''
          width={badge.width}
          height={badge.height}
          loading='lazy'
          className='h-10 w-auto'
        />
      </a>
      <span className='tilt-glare' aria-hidden />
    </div>
  )
}
