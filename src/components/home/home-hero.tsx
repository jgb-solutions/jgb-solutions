import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Pause, Play } from 'lucide-react'
import { HeroWaves } from '@/components/home/hero-waves'
import { Container, SectionLabel, buttonStyles } from '@/components/site/section'
import { SITE } from '@/lib/constants'
import { defineCopy, useLocale } from '@/lib/i18n'
import { offeredServices } from '@/lib/services'

const copy = defineCopy({
  en: {
    label: 'Web · Mobile · Social media',
    titleStart: 'Websites, apps and social media for',
    titleHighlight: 'your business',
    intro:
      'We design, build and run the digital side of your business: a website people trust, an app they keep, and social media that stays active.',
    start: 'Start a project',
    work: 'See our work',
    facts: ['10+ years', 'Dozens of clients', SITE.location],
    pauseMotion: 'Pause the background animation',
    playMotion: 'Play the background animation',
  },
  fr: {
    label: 'Web · Mobile · Réseaux sociaux',
    titleStart: 'Sites web, applications et réseaux sociaux pour',
    titleHighlight: 'votre entreprise',
    intro:
      'Nous concevons, développons et faisons vivre la partie numérique de votre entreprise : un site qui inspire confiance, une application qu’on garde et des réseaux sociaux toujours actifs.',
    start: 'Démarrer un projet',
    work: 'Voir nos réalisations',
    facts: ['Plus de 10 ans', 'Des dizaines de clients', 'Laval (Québec)'],
    pauseMotion: 'Mettre en pause l’animation d’arrière-plan',
    playMotion: 'Relancer l’animation d’arrière-plan',
  },
})

/**
 * The home page's opening band: black, with three orange waves weaving across it (`HeroWaves`),
 * a soft orange glow (`.hero-backdrop` in globals.css) and the brand orange as the accent.
 */
export function HomeHero() {
  const locale = useLocale()
  const t = copy[locale]
  const [paused, setPaused] = useState(false)

  return (
    <section className='relative isolate overflow-hidden bg-ink py-16 text-paper md:py-24'>
      <div className='hero-backdrop' data-paused={paused || undefined} aria-hidden>
        <div className='hero-glow' />
        <HeroWaves color='247, 150, 29' strength={0.45} paused={paused} />
      </div>

      <Container className='grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16'>
        <div className='flex flex-col gap-7'>
          <SectionLabel className='text-paper/85 opacity-100'>{t.label}</SectionLabel>
          <h1 className='font-display text-5xl font-extrabold leading-[0.98] tracking-tight text-balance sm:text-6xl lg:text-7xl'>
            {t.titleStart}{' '}
            <span className='box-decoration-clone underline decoration-brand decoration-[0.12em] underline-offset-[0.12em]'>
              {t.titleHighlight}
            </span>
            <span className='text-brand'>.</span>
          </h1>
          <p className='max-w-xl text-lg leading-relaxed text-paper/85 md:text-xl'>{t.intro}</p>
          <div className='flex flex-col gap-3 sm:flex-row'>
            <a href='#contact' className={buttonStyles('brand', 'hover:bg-paper hover:text-ink')}>
              {t.start} <ArrowRight className='h-4 w-4' />
            </a>
            <Link to='/projects' className={buttonStyles('outline', 'hover:border-brand')}>
              {t.work}
            </Link>
          </div>
          {/* Each fact on one line: stacked on phones, in a row with dots from the sm width */}
          <ul className='flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:gap-x-3 font-mono text-xs uppercase tracking-[0.15em] text-paper/80'>
            {t.facts.map((fact, i) => (
              <li key={fact} className='flex gap-3 whitespace-nowrap'>
                {i > 0 && (
                  <span className='hidden sm:inline' aria-hidden>
                    ·
                  </span>
                )}
                {fact}
              </li>
            ))}
          </ul>
        </div>

        <ul className='flex flex-col gap-3'>
          {offeredServices(locale).map(service => {
            const Icon = service.icon
            return (
              <li key={service.slug}>
                <Link
                  to='/services/$slug'
                  params={{ slug: service.slug }}
                  className='group flex items-start gap-5 border border-ink-line bg-ink-soft/80 p-6 transition-colors hover:border-brand'
                >
                  <span className='flex h-12 w-12 shrink-0 items-center justify-center bg-brand text-ink'>
                    <Icon className='h-6 w-6' aria-hidden />
                  </span>
                  <div className='flex flex-col gap-1'>
                    <h2 className='font-display text-lg font-bold'>{service.title}</h2>
                    <p className='text-sm text-muted-paper'>{service.shortDescription}</p>
                  </div>
                  <ArrowRight
                    className='ml-auto h-5 w-5 shrink-0 self-center text-brand transition-transform group-hover:translate-x-1'
                    aria-hidden
                  />
                </Link>
              </li>
            )
          })}
        </ul>
      </Container>

      {/* Moving content can be paused (WCAG 2.2.2); hidden when the visitor asked for less motion */}
      <button
        type='button'
        onClick={() => setPaused(value => !value)}
        aria-pressed={paused}
        aria-label={paused ? t.playMotion : t.pauseMotion}
        title={paused ? t.playMotion : t.pauseMotion}
        className='absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center border border-ink-line bg-ink/70 text-muted-paper transition-colors hover:border-brand hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:hidden md:right-6 md:bottom-6'
      >
        {paused ? (
          <Play className='h-4 w-4' aria-hidden />
        ) : (
          <Pause className='h-4 w-4' aria-hidden />
        )}
      </button>
    </section>
  )
}
