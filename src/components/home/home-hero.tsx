import { Link } from '@tanstack/react-router'
import { ArrowRight, Pause, Play } from 'lucide-react'
import { useState } from 'react'
import type { SectionTone } from '@/components/site/section'
import { HeroWaves } from '@/components/home/hero-waves'
import { Container, SectionLabel, buttonStyles, mutedText } from '@/components/site/section'
import { SITE } from '@/lib/constants'
import { defineCopy, useLocale } from '@/lib/i18n'
import { offeredServices } from '@/lib/services'
import { cn } from '@/lib/utils'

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

export function HomeHero({ tone }: { tone: SectionTone }) {
  const isBrand = tone === 'brand'
  const locale = useLocale()
  const t = copy[locale]
  const [paused, setPaused] = useState(false)

  return (
    <section
      className={cn(
        'relative isolate overflow-hidden py-16 md:py-24',
        isBrand ? 'bg-brand text-ink' : 'bg-paper text-ink border-b border-ink/10'
      )}
    >
      {isBrand && (
        <div className='hero-backdrop' data-paused={paused || undefined} aria-hidden>
          <div className='hero-glow' />
          <HeroWaves color='5, 7, 8' strength={0.18} paused={paused} />
        </div>
      )}
      <Container className='grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16'>
        <div className='flex flex-col gap-7'>
          <SectionLabel className={isBrand ? 'opacity-100' : 'text-brand-strong opacity-100'}>
            {t.label}
          </SectionLabel>
          <h1 className='font-display text-5xl font-extrabold leading-[0.98] tracking-tight text-balance sm:text-6xl lg:text-7xl'>
            {t.titleStart}{' '}
            <span
              className={cn(
                'box-decoration-clone',
                isBrand
                  ? 'underline decoration-ink decoration-[0.12em] underline-offset-[0.12em]'
                  : 'bg-[linear-gradient(transparent_58%,var(--color-brand)_58%)] px-1'
              )}
            >
              {t.titleHighlight}
            </span>
            .
          </h1>
          <p
            className={cn(
              'max-w-xl text-lg leading-relaxed md:text-xl',
              isBrand ? 'text-ink/90' : mutedText[tone]
            )}
          >
            {t.intro}
          </p>
          <div className='flex flex-col gap-3 sm:flex-row'>
            <a href='#contact' className={buttonStyles(isBrand ? 'ink' : 'brand')}>
              {t.start} <ArrowRight className='h-4 w-4' />
            </a>
            <Link to='/projects' className={buttonStyles('outline')}>
              {t.work}
            </Link>
          </div>
          <ul
            className={cn(
              'flex flex-col gap-1 font-mono text-xs uppercase tracking-[0.15em] sm:flex-row sm:flex-wrap sm:gap-x-3',
              isBrand ? 'text-ink/90' : mutedText[tone]
            )}
          >
            {t.facts.map((fact, index) => (
              <li key={fact} className='flex gap-3 whitespace-nowrap'>
                {index > 0 && (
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
                  className={cn(
                    'group flex items-start gap-5 p-6 transition-colors',
                    isBrand ? 'bg-ink text-paper hover:bg-ink-soft' : 'border border-ink/10 bg-mist'
                  )}
                >
                  <span className='flex h-12 w-12 shrink-0 items-center justify-center bg-brand text-ink'>
                    <Icon className='h-6 w-6' aria-hidden />
                  </span>
                  <div className='flex flex-col gap-1'>
                    <h2 className='font-display text-lg font-bold'>{service.title}</h2>
                    <p className={cn('text-sm', isBrand ? 'text-muted-paper' : 'text-muted-ink')}>
                      {service.shortDescription}
                    </p>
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
      {isBrand && (
        <button
          type='button'
          onClick={() => setPaused(value => !value)}
          aria-pressed={paused}
          aria-label={paused ? t.playMotion : t.pauseMotion}
          title={paused ? t.playMotion : t.pauseMotion}
          className='absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center border border-ink/25 bg-brand/70 text-ink/75 transition-colors hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:hidden md:right-6 md:bottom-6'
        >
          {paused ? (
            <Play className='h-3.5 w-3.5' aria-hidden />
          ) : (
            <Pause className='h-3.5 w-3.5' aria-hidden />
          )}
        </button>
      )}
    </section>
  )
}
