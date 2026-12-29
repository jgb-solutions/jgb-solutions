import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from 'react'
import type { Project } from '@/lib/projects'
import { Container, SectionLabel, Sweep, buttonStyles } from '@/components/site/section'
import { homeCopy } from '@/components/home/home-sections'
import { useTilt } from '@/components/home/tilt'
import { processCopy } from '@/components/site/process-section'
import { PlayTrademark } from '@/components/app-stores'
import { ResponsiveImage } from '@/components/responsive-image'
import { PLAY_DEVELOPER_URL, amazonBadge, playApps, playBadge } from '@/lib/app-stores'
import { defineCopy, useLocale } from '@/lib/i18n'
import { clientProjectsFor, productsFor } from '@/lib/products'
import { offeredServices } from '@/lib/services'
import { cn } from '@/lib/utils'

/*
 * Homepage option 1, "Signal" (owner, 2026-12-15: "give me 2 homepage options with the new hero.
 * Be creative."). The page keeps the hero's black-and-orange turn as its rhythm: sections alternate
 * black and orange, joined by waves that drift as you scroll. Motion below the hero follows the
 * scroll (CSS scroll-driven animations, see "Homepage option 1" in globals.css) or the visitor's
 * hand (the product carousel, card tilt), so nothing moves on its own and nothing needs a pause
 * button. Browsers without scroll-driven animations, and visitors who asked for less motion, get
 * the same page still.
 */

const carouselCopy = defineCopy({
  en: {
    previous: 'Previous product',
    next: 'Next product',
    position: (index: number, total: number) => `Product ${index} of ${total}`,
    carousel: 'Our products',
    show: (name: string) => `Show ${name}`,
    swipe: 'Swipe or use the arrows to see more',
    previousProject: 'Previous project',
    nextProject: 'Next project',
  },
  fr: {
    previous: 'Produit précédent',
    next: 'Produit suivant',
    position: (index: number, total: number) => `Produit ${index} sur ${total}`,
    carousel: 'Nos produits',
    show: (name: string) => `Afficher ${name}`,
    swipe: 'Balayez ou utilisez les flèches pour en voir plus',
    previousProject: 'Projet précédent',
    nextProject: 'Projet suivant',
  },
})

type Band = 'ink' | 'brand'

const bandClasses: Record<Band, string> = {
  ink: 'bg-ink text-paper',
  brand: 'bg-brand text-ink',
}

/** Secondary text on each band: 90% white on black (16:1; the owner wanted it whiter for reading), 80% black on orange (6.6:1). */
const softText: Record<Band, string> = {
  ink: 'text-paper/90',
  brand: 'text-ink/80',
}

/** Two waves drifting sideways with the scroll, from one band's colour into the next. */
export function WaveSeam({ from, to }: { from: Band; to: Band }) {
  return (
    <div
      aria-hidden
      className={cn(
        'relative h-16 overflow-hidden md:h-24',
        from === 'ink' ? 'bg-ink' : 'bg-brand',
        to === 'ink' ? 'text-ink' : 'text-brand'
      )}
    >
      <svg
        className='signal-wave signal-wave-back absolute bottom-0 left-0 h-full w-[200%] opacity-40'
        viewBox='0 0 2880 100'
        preserveAspectRatio='none'
      >
        <path
          fill='currentColor'
          d='M0 55 C 240 15 480 95 720 55 S 1200 15 1440 55 S 1920 95 2160 55 S 2640 15 2880 55 V 100 H 0 Z'
        />
      </svg>
      <svg
        className='signal-wave signal-wave-front absolute bottom-0 left-0 h-full w-[200%]'
        viewBox='0 0 2880 100'
        preserveAspectRatio='none'
      >
        <path
          fill='currentColor'
          d='M0 70 C 360 35 720 100 1080 70 S 1800 35 2160 70 S 2700 100 2880 70 V 100 H 0 Z'
        />
      </svg>
    </div>
  )
}

function Heading({
  band,
  label,
  title,
  intro,
  action,
}: {
  band: Band
  label: string
  title: string
  intro?: string
  action?: ReactNode
}) {
  return (
    <div className='signal-reveal flex flex-col justify-between gap-6 md:flex-row md:items-end'>
      <div className='flex max-w-3xl flex-col gap-4'>
        <SectionLabel className='opacity-100'>{label}</SectionLabel>
        <h2 className='font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-balance md:text-6xl'>
          {title}
        </h2>
        {intro && (
          <p className={cn('max-w-2xl text-lg leading-relaxed', softText[band])}>{intro}</p>
        )}
      </div>
      {action}
    </div>
  )
}

/** Services as big rows; hovering or focusing one floods it with the other band colour. */
export function SignalServices() {
  const locale = useLocale()
  const t = homeCopy[locale]
  return (
    <section id='services' className={cn(bandClasses.ink, 'py-20 md:py-28')}>
      <Container className='flex flex-col gap-12'>
        <Heading
          band='ink'
          label={t.servicesLabel}
          title={t.servicesTitle}
          intro={t.servicesIntro}
        />
        <ul className='flex flex-col border-t border-ink-line'>
          {offeredServices(locale).map(service => {
            const Icon = service.icon
            return (
              <li key={service.slug} className='signal-reveal border-b border-ink-line'>
                <Link
                  to='/services/$slug'
                  params={{ slug: service.slug }}
                  aria-label={t.learnMoreAbout(service.title)}
                  className='signal-row group relative isolate grid grid-cols-[auto_1fr_auto] items-start gap-x-5 gap-y-3 px-2 py-7 md:grid-cols-[auto_minmax(0,0.85fr)_minmax(0,1.35fr)_auto] lg:grid-cols-[auto_18rem_minmax(0,1fr)_auto] md:items-center md:gap-x-6 md:px-4 md:py-6'
                >
                  <span className='flex h-12 w-12 items-center justify-center bg-brand text-ink transition-colors group-hover:bg-ink group-hover:text-brand group-focus-visible:bg-ink group-focus-visible:text-brand md:h-14 md:w-14'>
                    <Icon className='h-6 w-6' aria-hidden />
                  </span>
                  <h3 className='font-display text-3xl font-extrabold leading-tight tracking-tight md:text-4xl'>
                    {service.title}
                  </h3>
                  <ArrowUpRight
                    className='h-7 w-7 self-center transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 md:order-last md:h-9 md:w-9'
                    aria-hidden
                  />
                  <div className='col-span-3 flex flex-col gap-3 md:col-span-1'>
                    <p className='leading-relaxed text-paper/90 transition-colors group-hover:text-ink group-focus-visible:text-ink'>
                      {service.description}
                    </p>
                    <ul className='flex flex-wrap gap-2'>
                      {service.offerings.slice(0, 3).map(offering => (
                        <li
                          key={offering}
                          className='border border-paper/25 px-2.5 py-1 text-xs text-paper transition-colors group-hover:border-ink/30 group-hover:text-ink group-focus-visible:border-ink/30 group-focus-visible:text-ink'
                        >
                          {offering}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}

/** Our products in a 3D carousel turned by the visitor: buttons, arrow keys, swipe or a click. */
export function SignalProducts() {
  const locale = useLocale()
  const t = homeCopy[locale]
  const c = carouselCopy[locale]
  const products = productsFor(locale)
  const [active, setActive] = useState(0)
  const drag = useRef<{ x: number; id: number } | null>(null)
  const tilt = useTilt(6)
  if (products.length === 0) return null
  const total = products.length
  const go = (index: number) => setActive(((index % total) + total) % total)

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') go(active + 1)
    else if (event.key === 'ArrowLeft') go(active - 1)
    else return
    event.preventDefault()
  }
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: event.clientX, id: event.pointerId }
  }
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current
    drag.current = null
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x
    if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1))
  }
  const current = products[active]

  return (
    <section
      id='products'
      className={cn(bandClasses.brand, 'overflow-hidden py-20 md:py-28 lg:py-16')}
    >
      <Container className='flex flex-col gap-12 lg:gap-8'>
        <Heading
          band='brand'
          label={t.productsLabel}
          title={t.productsTitle}
          intro={t.productsIntro}
          action={
            <Link
              to='/products'
              className={buttonStyles('ink', 'shrink-0 self-start md:self-auto')}
            >
              <Sweep>
                {t.allProducts} <ArrowRight className='h-4 w-4' />
              </Sweep>
            </Link>
          }
        />
        <div
          role='region'
          aria-roledescription='carousel'
          aria-label={c.carousel}
          tabIndex={0}
          onKeyDown={onKeyDown}
          className='flex flex-col gap-6 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-ink'
        >
          <div
            className='signal-stage relative h-[28rem] touch-pan-y select-none sm:h-[34rem] md:h-[33rem] lg:h-[20rem]'
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (drag.current = null)}
          >
            {products.map((product, index) => {
              let offset = index - active
              if (offset > total / 2) offset -= total
              if (offset < -total / 2) offset += total
              const hidden = Math.abs(offset) > 2
              const isActive = offset === 0
              return (
                <div
                  key={product.slug}
                  className='signal-slide absolute top-0 left-1/2 w-full md:w-[72%] lg:w-[74%] lg:max-w-4xl'
                  style={
                    {
                      '--offset': String(offset),
                      '--depth': String(Math.abs(offset)),
                    } as CSSProperties
                  }
                  aria-hidden={!isActive}
                  data-hidden={hidden || undefined}
                  data-active={isActive || undefined}
                >
                  {isActive ? (
                    <div className='tilt' {...tilt}>
                      <ProductSlide product={product} visit={t.visit(product.title)} active />
                    </div>
                  ) : (
                    <button
                      type='button'
                      tabIndex={-1}
                      onClick={() => go(index)}
                      aria-label={c.show(product.title)}
                      className='block w-full cursor-pointer text-left'
                    >
                      <ProductSlide product={product} visit={t.visit(product.title)} />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
          <div className='flex items-center justify-between gap-4'>
            <p className='font-mono text-xs uppercase tracking-[0.2em]' aria-live='polite'>
              {c.position(active + 1, total)} · {current?.title}
            </p>
            <div className='flex gap-2'>
              <button
                type='button'
                onClick={() => go(active - 1)}
                aria-label={c.previous}
                className='flex h-12 w-12 items-center justify-center bg-ink text-paper transition-colors hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'
              >
                <ArrowLeft className='h-5 w-5' aria-hidden />
              </button>
              <button
                type='button'
                onClick={() => go(active + 1)}
                aria-label={c.next}
                className='flex h-12 w-12 items-center justify-center bg-ink text-paper transition-colors hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'
              >
                <ArrowRight className='h-5 w-5' aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

function ProductSlide({
  product,
  visit,
  active = false,
}: {
  product: Project
  visit: string
  active?: boolean
}) {
  return (
    <article className='relative overflow-hidden bg-ink text-paper shadow-[0_30px_60px_-20px_rgb(5_7_8/0.55)] lg:grid lg:h-[20rem] lg:grid-cols-[1.15fr_1fr]'>
      <div className='aspect-[16/10] overflow-hidden lg:aspect-auto lg:h-full'>
        <ResponsiveImage
          src={product.image}
          sizes='(min-width: 1024px) 30rem, (min-width: 768px) 72vw, 100vw'
          alt=''
          loading='lazy'
          className='h-full w-full object-cover object-top'
        />
      </div>
      <div className='flex flex-col gap-2.5 p-5 md:p-6 lg:justify-center lg:p-8'>
        <p className='font-mono text-[11px] uppercase tracking-[0.2em] text-paper/90'>
          {product.category}
        </p>
        <h3 className='font-display text-2xl font-bold md:text-3xl'>
          {active ? (
            <Link to='/projects/$slug' params={{ slug: product.slug }} className='hover:text-brand'>
              {product.title}
            </Link>
          ) : (
            product.title
          )}
        </h3>
        <p className='line-clamp-3 text-sm leading-relaxed text-paper/90'>{product.description}</p>
        {product.url && (
          <a
            href={product.url}
            target='_blank'
            rel='noopener noreferrer'
            tabIndex={active ? undefined : -1}
            className='inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-brand'
          >
            {visit} <ArrowUpRight className='h-4 w-4' aria-hidden />
          </a>
        )}
      </div>
      <span className='signal-shade' aria-hidden />
      <span className='tilt-glare' aria-hidden />
    </article>
  )
}

/**
 * Client work: on large screens the section pins and the projects slide sideways as you scroll
 * down; elsewhere it is a row you swipe.
 */
export function SignalWork() {
  const locale = useLocale()
  const t = homeCopy[locale]
  const c = carouselCopy[locale]
  const work = clientProjectsFor(locale).slice(0, 4)
  const viewport = useRef<HTMLDivElement>(null)
  if (work.length === 0) return null
  const step = (direction: 1 | -1) => {
    const el = viewport.current
    const card = el?.querySelector('li')
    if (!el || !card) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: direction * (card.offsetWidth + 24), behavior: reduce ? 'auto' : 'smooth' })
  }
  return (
    <section
      id='work'
      className={cn(bandClasses.ink, 'signal-work')}
      style={{ '--count': String(work.length) } as CSSProperties}
    >
      <div className='signal-work-sticky flex flex-col justify-center gap-10 py-20 md:py-24 lg:justify-start lg:gap-8 lg:pt-28 lg:pb-10'>
        <Container>
          <Heading
            band='ink'
            label={t.workLabel}
            title={t.workTitle}
            intro={t.workIntro}
            action={
              <Link
                to='/projects'
                className={buttonStyles('paper', 'shrink-0 self-start md:self-auto')}
              >
                <Sweep>
                  {t.allWork} <ArrowRight className='h-4 w-4' />
                </Sweep>
              </Link>
            }
          />
        </Container>
        <div className='signal-work-viewport' ref={viewport}>
          <ul className='signal-work-track'>
            {work.map((project, index) => (
              <li
                key={project.slug}
                className='signal-work-card'
                style={{ '--i': String(index) } as CSSProperties}
              >
                <Link
                  to='/projects/$slug'
                  params={{ slug: project.slug }}
                  className='group flex flex-col gap-4'
                >
                  <div className='aspect-[16/10] overflow-hidden border border-ink-line'>
                    <ResponsiveImage
                      src={project.image}
                      sizes='(min-width: 1024px) 52vw, 82vw'
                      alt={t.website(project.title)}
                      loading='lazy'
                      className='signal-work-shot h-full w-full object-cover object-top'
                    />
                  </div>
                  <div className='flex items-baseline justify-between gap-4'>
                    <h3 className='font-display text-2xl font-bold group-hover:text-brand md:text-3xl'>
                      {project.title}
                    </h3>
                    <p className='shrink-0 font-mono text-sm text-paper/90'>
                      {[project.category, project.year].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {/* Shown by globals.css only while the row is pinned: fills as the projects pass */}
        <Container>
          <div className='signal-work-progress' aria-hidden>
            <span />
          </div>
        </Container>
        {/* Hidden by globals.css while the row is pinned (it needs no controls then) */}
        <Container className='signal-work-nav'>
          <div className='flex items-center justify-between gap-4'>
            <p className='text-sm text-paper/90'>{c.swipe}</p>
            <div className='flex gap-2'>
              <button
                type='button'
                onClick={() => step(-1)}
                aria-label={c.previousProject}
                className='flex h-12 w-12 items-center justify-center bg-paper text-ink transition-colors hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
              >
                <ArrowLeft className='h-5 w-5' aria-hidden />
              </button>
              <button
                type='button'
                onClick={() => step(1)}
                aria-label={c.nextProject}
                className='flex h-12 w-12 items-center justify-center bg-paper text-ink transition-colors hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
              >
                <ArrowRight className='h-5 w-5' aria-hidden />
              </button>
            </div>
          </div>
        </Container>
      </div>
    </section>
  )
}

/** The four steps on one line that draws itself from the first call to the launch as you scroll. */
export function SignalProcess() {
  const t = processCopy[useLocale()]
  return (
    <section id='process' className={cn(bandClasses.brand, 'signal-process py-20 md:py-28')}>
      <Container className='flex flex-col gap-14'>
        <Heading band='brand' label={t.label} title={t.title} />
        <ol className='relative grid grid-cols-1 gap-10 pl-10 lg:grid-cols-4 lg:gap-8 lg:pt-14 lg:pl-0'>
          <span
            aria-hidden
            className='absolute top-2 bottom-2 left-[0.6875rem] w-0.5 bg-ink/20 lg:top-[1.0625rem] lg:right-0 lg:bottom-auto lg:left-0 lg:h-0.5 lg:w-auto'
          />
          <span
            aria-hidden
            className='signal-process-line absolute top-2 bottom-2 left-[0.6875rem] w-0.5 bg-ink lg:top-[1.0625rem] lg:right-0 lg:bottom-auto lg:left-0 lg:h-0.5 lg:w-auto'
          />
          {t.steps.map((step, i) => (
            <li
              key={step.title}
              className='signal-step relative flex flex-col gap-3 bg-paper p-6 lg:bg-transparent lg:p-0'
              style={{ '--step': String(i) } as CSSProperties}
            >
              <span
                aria-hidden
                className='absolute top-0 -left-10 h-6 w-6 border-2 border-ink bg-brand lg:-top-14 lg:left-0 lg:h-9 lg:w-9'
              >
                <span className='signal-step-dot absolute inset-1 bg-ink' />
              </span>
              <span className='font-display text-6xl font-extrabold leading-none tracking-tight'>
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className='font-display text-2xl font-bold'>{step.title}</h3>
              <p className='leading-relaxed text-ink/80'>{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}

/** Our Google Play apps, floating at different depths as you scroll; each tilts under the pointer. */
export function SignalApps() {
  const locale = useLocale()
  const t = homeCopy[locale]
  const apps = playApps(locale)
  const badge = playBadge(locale)
  const projectSlugs = new Set(productsFor(locale).map(project => project.slug))
  if (apps.length === 0) return null
  return (
    <section id='apps' className={cn(bandClasses.ink, 'py-20 md:py-28')}>
      <Container className='flex flex-col gap-14'>
        <Heading
          band='ink'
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
              <Sweep>
                {t.allApps} <ArrowUpRight className='h-4 w-4' aria-hidden />
              </Sweep>
            </a>
          }
        />
        <ul className='grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-5'>
          {apps.map((app, index) => (
            <li
              key={app.id}
              className='signal-float last:odd:col-span-2 lg:last:odd:col-span-1'
              style={{ '--lift': index % 2 ? '1' : '-1' } as CSSProperties}
            >
              <AppCard
                name={app.name}
                tagline={app.tagline}
                icon={app.icon}
                playUrl={app.googlePlay}
                amazonUrl={app.amazonAppstore}
                projectSlug={projectSlugs.has(app.product) ? app.product : undefined}
                badge={badge}
                getLabel={t.getOnGooglePlay(app.name)}
              />
            </li>
          ))}
        </ul>
        <PlayTrademark className='text-xs text-paper/90' />
      </Container>
    </section>
  )
}

function AppCard({
  name,
  tagline,
  icon,
  playUrl,
  amazonUrl,
  projectSlug,
  badge,
  getLabel,
}: {
  name: string
  tagline: string
  icon: string
  playUrl: string
  amazonUrl: string | null
  projectSlug?: string
  badge: { src: string; width: number; height: number }
  getLabel: string
}) {
  const tilt = useTilt(10)
  return (
    <div
      className='tilt group relative flex h-full flex-col items-start gap-4 border border-ink-line bg-ink-soft p-4 sm:p-6'
      {...tilt}
    >
      <img
        src={icon}
        alt=''
        width={64}
        height={64}
        loading='lazy'
        className='h-14 w-14 rounded-2xl shadow-[0_12px_30px_-8px_rgb(247_150_29/0.45)] sm:h-16 sm:w-16'
      />
      <div className='flex flex-col gap-1.5'>
        <h3 className='font-display text-lg font-bold sm:text-xl'>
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
        <p className='text-sm leading-relaxed text-balance text-paper/90'>{tagline}</p>
      </div>
      <div className='mt-auto flex w-full flex-col items-start gap-3 pt-2'>
        <a
          href={playUrl}
          target='_blank'
          rel='noopener noreferrer'
          aria-label={getLabel}
          className='relative z-10 inline-block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current'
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
        {amazonUrl && (
          <a
            href={amazonUrl}
            target='_blank'
            rel='noopener noreferrer'
            className='relative z-10 inline-block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current'
          >
            <img
              {...amazonBadge(true)}
              loading='lazy'
              className='h-auto w-full max-w-36 sm:h-12 sm:w-auto sm:max-w-none'
            />
          </a>
        )}
      </div>
      <span className='tilt-glare' aria-hidden />
    </div>
  )
}
