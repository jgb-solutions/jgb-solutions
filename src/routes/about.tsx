import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight, Download } from 'lucide-react'
import {
  Container,
  Section,
  SectionHeading,
  SectionLabel,
  Sweep,
  buttonStyles,
  mutedText,
} from '@/components/site/section'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { FOUNDER_SOCIAL, SITE } from '@/lib/constants'
import { defineCopy, formatNumber, useLocale } from '@/lib/i18n'
import { products } from '@/lib/products'
import { ORGANIZATION_REF, createPageSEO, pageUrl } from '@/lib/seo'

const copy = defineCopy({
  en: {
    title: 'About | JGB Solutions',
    description:
      'JGB Solutions is a web and mobile studio in Laval, Québec, founded by Jean Gérard Bousiquot. Building for the web since 2009.',
    label: 'About',
    jobTitle: 'Founder',
    headingStart: "Software that's fast, simple and",
    headingHighlight: 'made to last',
    intro: `JGB Solutions is a web and mobile studio in ${SITE.location}. We design and build websites, Shopify online stores, mobile apps and social media for businesses, and we make products of our own.`,
    stats: {
      years: { value: '10+', label: 'years building for the web' },
      clients: { value: 'Dozens', label: 'of clients and projects' },
      products: 'products of our own',
    },
    photoAlt: 'Jean Gérard Bousiquot, founder of JGB Solutions',
    founderLabel: 'The founder',
    founderText: [
      "I've been building for the web since 2009. Over the years I've led teams and delivered projects in legal tech, AI-powered systems and enterprise software, and I've built websites for organizations, businesses and creators.",
      'I started JGB Solutions to do that work as a studio: client projects on one side, our own products on the other. I care about performance and simplicity, and I enjoy mentoring developers along the way.',
    ],
    resumeEnglish: 'Resume (English)',
    resumeFrench: 'Resume (French)',
    principlesLabel: 'How we work',
    principlesTitle: 'What we care about',
    principles: [
      {
        title: 'Fast by default',
        text: 'Pages that load quickly and apps that respond right away, on any phone and any connection.',
      },
      {
        title: 'Simple over clever',
        text: 'Clear code and plain tools that are easy to maintain, so your project stays healthy after launch.',
      },
      {
        title: 'Ship, then improve',
        text: 'We get a working version in front of real people early, then make it better with what we learn.',
      },
      {
        title: 'Built to last',
        text: 'We run our own products every day, so we build the way we would want our own work built.',
      },
    ],
    ourServices: 'Our services',
    ourProducts: 'Our products',
  },
  fr: {
    title: 'À propos | JGB Solutions',
    description:
      'JGB Solutions est un studio web et mobile établi à Laval, au Québec, fondé par Jean Gérard Bousiquot. Nous créons pour le web depuis 2009.',
    label: 'À propos',
    jobTitle: 'Fondateur',
    headingStart: 'Des logiciels rapides, simples et',
    headingHighlight: 'faits pour durer',
    intro: `JGB Solutions est un studio web et mobile établi à Laval, au Québec. Nous concevons et réalisons des sites web, des boutiques en ligne Shopify, des applications mobiles et la présence sur les réseaux sociaux des entreprises, et nous créons nos propres produits.`,
    stats: {
      years: { value: '10+', label: 'ans à créer pour le web' },
      clients: { value: 'Des dizaines', label: 'de clients et de projets' },
      products: 'produits bien à nous',
    },
    photoAlt: 'Jean Gérard Bousiquot, fondateur de JGB Solutions',
    founderLabel: 'Le fondateur',
    founderText: [
      'Je crée pour le web depuis 2009. Au fil des années, j’ai dirigé des équipes et mené à bien des projets en technologies juridiques, en systèmes propulsés par l’IA et en logiciels d’entreprise, et j’ai réalisé des sites web pour des organismes, des entreprises et des créateurs.',
      'J’ai fondé JGB Solutions pour faire ce travail en studio : des projets clients d’un côté, nos propres produits de l’autre. Je tiens à la performance et à la simplicité, et j’aime accompagner des développeurs en chemin.',
    ],
    resumeEnglish: 'CV (anglais)',
    resumeFrench: 'CV (français)',
    principlesLabel: 'Notre méthode',
    principlesTitle: 'Ce qui compte pour nous',
    principles: [
      {
        title: 'Rapide par défaut',
        text: 'Des pages qui se chargent vite et des applications qui répondent aussitôt, sur n’importe quel téléphone et n’importe quelle connexion.',
      },
      {
        title: 'La simplicité avant l’astuce',
        text: 'Un code clair et des outils éprouvés, faciles à maintenir, pour que votre projet reste en bonne santé après le lancement.',
      },
      {
        title: 'Lancer, puis améliorer',
        text: 'Nous mettons tôt une version fonctionnelle entre les mains de vrais utilisateurs, puis nous l’améliorons grâce à ce que nous apprenons.',
      },
      {
        title: 'Conçu pour durer',
        text: 'Nous faisons tourner nos propres produits au quotidien : nous construisons donc comme nous voudrions qu’on construise pour nous.',
      },
    ],
    ourServices: 'Nos services',
    ourProducts: 'Nos produits',
  },
})

// Draft copy built from the founder's earlier About text, README and project write-ups. The user
// will rewrite it in their own words (docs/TODO-redesign.md). This is the only page that names
// the founder and shows their photo; the home page speaks as the business.
export const Route = createFileRoute('/about')({
  head: ({ match: { context } }) => {
    const { locale } = context
    const t = copy[locale]
    return createPageSEO({
      title: t.title,
      description: t.description,
      path: '/about',
      locale,
      breadcrumbs: [{ name: t.label, path: '/about' }],
      jsonLd: [
        {
          '@type': 'AboutPage',
          url: pageUrl('/about', locale),
          inLanguage: locale,
          about: ORGANIZATION_REF,
          mainEntity: {
            '@type': 'Person',
            name: SITE.author,
            jobTitle: t.jobTitle,
            worksFor: ORGANIZATION_REF,
            image: 'https://public.jgb.solutions/jgb-2022-800.jpg',
            sameAs: [FOUNDER_SOCIAL.linkedin],
          },
        },
      ],
    })
  },
  component: AboutPage,
})

function AboutPage() {
  const locale = useLocale()
  const t = copy[locale]
  const stats = [
    t.stats.years,
    t.stats.clients,
    { value: formatNumber(products.length, locale), label: t.stats.products },
  ]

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
            <dl className='mt-6 grid grid-cols-1 gap-px bg-ink-line sm:grid-cols-3'>
              {stats.map(stat => (
                <div
                  key={stat.label}
                  className='flex flex-col gap-1 bg-ink py-5 sm:px-6 sm:first:pl-0'
                >
                  <dt className='order-2 text-sm text-muted-paper'>{stat.label}</dt>
                  <dd className='order-1 font-display text-4xl font-extrabold text-brand'>
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Container>
        </section>

        <Section tone='paper'>
          <div className='grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16'>
            <div className='aspect-[4/5] max-w-md overflow-hidden border border-ink/10'>
              <img
                src='https://public.jgb.solutions/jgb-2022-800.jpg'
                alt={t.photoAlt}
                className='h-full w-full object-cover object-center'
              />
            </div>
            <div className='flex flex-col items-start gap-6'>
              <SectionLabel className='text-brand-strong opacity-100'>
                {t.founderLabel}
              </SectionLabel>
              <h2 className='font-display text-4xl font-extrabold tracking-tight md:text-5xl'>
                Jean Gérard Bousiquot
              </h2>
              <div
                className={`flex max-w-xl flex-col gap-4 text-lg leading-relaxed ${mutedText.paper}`}
              >
                {t.founderText.map(paragraph => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <div className='flex flex-col gap-3 sm:flex-row'>
                <a
                  href='/assets/resumes/Resume-English.pdf'
                  target='_blank'
                  rel='noopener noreferrer'
                  className={buttonStyles('outline')}
                  hrefLang='en'
                >
                  <Sweep>
                    <Download className='h-4 w-4' aria-hidden /> {t.resumeEnglish}
                  </Sweep>
                </a>
                <a
                  href='/assets/resumes/Resume-French.pdf'
                  target='_blank'
                  rel='noopener noreferrer'
                  className={buttonStyles('outline')}
                  hrefLang='fr'
                >
                  <Sweep>
                    <Download className='h-4 w-4' aria-hidden /> {t.resumeFrench}
                  </Sweep>
                </a>
              </div>
            </div>
          </div>
        </Section>

        <Section tone='mist' containerClassName='flex flex-col gap-12'>
          <SectionHeading tone='mist' label={t.principlesLabel} title={t.principlesTitle} />
          <ul className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4'>
            {t.principles.map(principle => (
              <li
                key={principle.title}
                className='flex flex-col gap-3 border-t-4 border-brand bg-paper p-7'
              >
                <h3 className='font-display text-xl font-bold'>{principle.title}</h3>
                <p className={`leading-relaxed ${mutedText.paper}`}>{principle.text}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section tone='paper' className='py-16 md:py-20'>
          <div className='flex flex-col gap-4 sm:flex-row'>
            <Link to='/services' className={buttonStyles('ink')}>
              <Sweep>
                {t.ourServices} <ArrowRight className='h-4 w-4' aria-hidden />
              </Sweep>
            </Link>
            <Link to='/products' className={buttonStyles('outline')}>
              <Sweep>
                {t.ourProducts} <ArrowRight className='h-4 w-4' aria-hidden />
              </Sweep>
            </Link>
          </div>
        </Section>
      </main>
      <SiteFooter />
    </div>
  )
}
