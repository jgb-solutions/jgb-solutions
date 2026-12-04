import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import type { SectionTone } from '@/components/site/section'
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
    facts: `10+ years · Dozens of clients · ${SITE.location}`,
  },
  fr: {
    label: 'Web · Mobile · Réseaux sociaux',
    titleStart: 'Sites web, applications et réseaux sociaux pour',
    titleHighlight: 'votre entreprise',
    intro:
      'Nous concevons, développons et faisons vivre la partie numérique de votre entreprise : un site qui inspire confiance, une application qu’on garde et des réseaux sociaux toujours actifs.',
    start: 'Démarrer un projet',
    work: 'Voir nos réalisations',
    facts: 'Plus de 10 ans · Des dizaines de clients · Laval (Québec)',
  },
})

export function HomeHero({ tone }: { tone: SectionTone }) {
  const isBrand = tone === 'brand'
  const locale = useLocale()
  const t = copy[locale]

  return (
    <section
      className={cn(
        'py-16 md:py-24',
        isBrand ? 'bg-brand text-ink' : 'bg-paper text-ink border-b border-ink/10'
      )}
    >
      <Container className='grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16'>
        <div className='flex flex-col gap-7'>
          <SectionLabel className={isBrand ? '' : 'text-brand-strong opacity-100'}>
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
          <p className={cn('max-w-xl text-lg leading-relaxed md:text-xl', mutedText[tone])}>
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
          <p className={cn('font-mono text-xs uppercase tracking-[0.15em]', mutedText[tone])}>
            {t.facts}
          </p>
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
    </section>
  )
}
