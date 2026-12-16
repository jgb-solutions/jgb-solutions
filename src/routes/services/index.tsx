import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight, Check } from 'lucide-react'
import { ProcessSection } from '@/components/site/process-section'
import {
  Container,
  Section,
  SectionLabel,
  Sweep,
  buttonStyles,
  mutedText,
} from '@/components/site/section'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { defineCopy, useLocale } from '@/lib/i18n'
import { createPageSEO } from '@/lib/seo'
import { offeredServices } from '@/lib/services'
import { cn } from '@/lib/utils'

const copy = defineCopy({
  en: {
    title: 'Services - Websites, E-commerce, Mobile Apps & Social Media | JGB Solutions',
    description:
      'JGB Solutions designs and builds websites and mobile apps and manages social media for businesses. See what each service includes. Contact us for a quote.',
    label: 'Services',
    headingStart: 'Everything your business needs',
    headingHighlight: 'online',
    intro:
      'A website people trust, an app they keep, and social media that stays active. One team handles it from the first call to the updates after launch.',
    learnMore: 'Learn more',
    learnMoreAbout: (service: string) => `Learn more about ${service}`,
    contractLabel: 'Contract work',
    contractTitle: 'Need an extra engineer?',
    contractText:
      'Besides full projects, we also work inside your team on contract. Add a senior engineer with 10+ years of experience to your product, for a few weeks or a few months.',
    contractCta: "Let's talk",
    contractSkills: [
      'TypeScript and React, front to back',
      'Web and mobile apps',
      'Performance and architecture',
      'Code reviews and mentoring',
    ],
  },
  fr: {
    title:
      'Services - Sites web, commerce en ligne, applications mobiles et réseaux sociaux | JGB Solutions',
    description:
      'JGB Solutions conçoit et développe des sites web et des applications mobiles, et gère les réseaux sociaux des entreprises. Découvrez ce que comprend chaque service. Contactez-nous pour un devis.',
    label: 'Services',
    headingStart: 'Tout ce qu’il faut à votre entreprise',
    headingHighlight: 'en ligne',
    intro:
      'Un site qui inspire confiance, une application qu’on garde et des réseaux sociaux toujours actifs. Une seule équipe s’en occupe, du premier appel aux mises à jour après le lancement.',
    learnMore: 'En savoir plus',
    learnMoreAbout: (service: string) => `En savoir plus : ${service}`,
    contractLabel: 'Renfort technique',
    contractTitle: 'Besoin d’un développeur de plus ?',
    contractText:
      'En plus des projets complets, nous travaillons aussi au sein de votre équipe, sous contrat. Ajoutez à votre produit un développeur chevronné, fort de plus de 10 ans d’expérience, pour quelques semaines ou quelques mois.',
    contractCta: 'Parlons-en',
    contractSkills: [
      'TypeScript et React, du front-end au back-end',
      'Applications web et mobiles',
      'Performance et architecture',
      'Revues de code et mentorat',
    ],
  },
})

export const Route = createFileRoute('/services/')({
  head: ({ match: { context } }) => {
    const t = copy[context.locale]
    return createPageSEO({
      title: t.title,
      description: t.description,
      path: '/services',
      locale: context.locale,
      breadcrumbs: [{ name: t.label, path: '/services' }],
    })
  },
  component: ServicesPage,
})

function ServicesPage() {
  const locale = useLocale()
  const t = copy[locale]
  return (
    <div className='flex min-h-screen flex-col'>
      <SiteHeader />
      <main id='main' className='flex-1'>
        <section className='bg-ink py-16 text-paper md:py-24'>
          <Container className='flex max-w-7xl flex-col gap-6'>
            <SectionLabel className='text-brand opacity-100'>{t.label}</SectionLabel>
            <h1 className='max-w-4xl font-display text-5xl font-extrabold leading-[0.98] tracking-tight text-balance sm:text-6xl lg:text-7xl'>
              {t.headingStart} <span className='text-brand'>{t.headingHighlight}</span>.
            </h1>
            <p className='max-w-2xl text-lg leading-relaxed text-muted-paper md:text-xl'>
              {t.intro}
            </p>
          </Container>
        </section>

        {offeredServices(locale).map((service, index) => {
          const Icon = service.icon
          const tone = index % 2 === 0 ? 'paper' : 'mist'
          return (
            <Section key={service.slug} tone={tone} id={service.slug}>
              <div className='grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16'>
                <div className='flex flex-col items-start gap-6'>
                  <span className='flex h-14 w-14 items-center justify-center bg-brand text-ink'>
                    <Icon className='h-7 w-7' aria-hidden />
                  </span>
                  <h2 className='font-display text-4xl font-extrabold tracking-tight md:text-5xl'>
                    {service.title}
                  </h2>
                  <p className={cn('max-w-xl text-lg leading-relaxed', mutedText[tone])}>
                    {service.description}
                  </p>
                  <Link
                    to='/services/$slug'
                    params={{ slug: service.slug }}
                    className={buttonStyles('ink')}
                    aria-label={t.learnMoreAbout(service.title)}
                  >
                    <Sweep>
                      {t.learnMore} <ArrowRight className='h-4 w-4' />
                    </Sweep>
                  </Link>
                </div>
                <ul className='flex flex-col self-center border-t border-ink/10'>
                  {service.offerings.map(offering => (
                    <li
                      key={offering}
                      className='flex items-center gap-4 border-b border-ink/10 py-4 text-lg'
                    >
                      <Check className='h-5 w-5 shrink-0 text-brand-strong' aria-hidden />
                      {offering}
                    </li>
                  ))}
                </ul>
              </div>
            </Section>
          )
        })}

        {/* Freelance / contract work, offered by the studio (the user wants to stay available for it) */}
        <Section tone='mist' id='contract-work'>
          <div className='grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16'>
            <div className='flex flex-col items-start gap-6'>
              <SectionLabel className='text-brand-strong opacity-100'>
                {t.contractLabel}
              </SectionLabel>
              <h2 className='font-display text-4xl font-extrabold tracking-tight md:text-5xl'>
                {t.contractTitle}
              </h2>
              <p className={cn('max-w-xl text-lg leading-relaxed', mutedText.mist)}>
                {t.contractText}
              </p>
              <a href='#contact' className={buttonStyles('ink')}>
                <Sweep>
                  {t.contractCta} <ArrowRight className='h-4 w-4' />
                </Sweep>
              </a>
            </div>
            <ul className='flex flex-col self-center border-t border-ink/10'>
              {t.contractSkills.map(skill => (
                <li
                  key={skill}
                  className='flex items-center gap-4 border-b border-ink/10 py-4 text-lg'
                >
                  <Check className='h-5 w-5 shrink-0 text-brand-strong' aria-hidden />
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <ProcessSection tone='ink' />
      </main>
      <SiteFooter />
    </div>
  )
}
