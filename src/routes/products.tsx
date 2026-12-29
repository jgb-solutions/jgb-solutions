import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { SectionTone } from '@/components/site/section'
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
import { storeLinks } from '@/lib/app-stores'
import { defineCopy, useLocale } from '@/lib/i18n'
import { productKind, productsFor } from '@/lib/products'
import { createPageSEO, productJsonLd } from '@/lib/seo'
import { cn } from '@/lib/utils'
import { ResponsiveImage } from '@/components/responsive-image'
import { AmazonAppstoreBadge, GooglePlayBadge, PlatformChips } from '@/components/app-stores'

const copy = defineCopy({
  en: {
    title: 'Products | JGB Solutions',
    description: (names: string) =>
      `Apps, games and media sites built and run by JGB Solutions: ${names}.`,
    listName: 'Products by JGB Solutions',
    label: 'Products',
    headingStart: 'We build our own products',
    headingHighlight: 'too',
    intro:
      "Alongside client work, we design, build and run our own apps, games and media sites. They're live, they're free to use, and they show what we can build for you.",
    builtWith: 'Built with',
    visit: (name: string) => `Visit ${name}`,
    howWeBuilt: (name: string) => `How we built ${name}`,
    howWeBuiltIt: 'How we built it',
  },
  fr: {
    title: 'Produits | JGB Solutions',
    description: (names: string) =>
      `Applications, jeux et sites médias conçus et exploités par JGB Solutions : ${names}.`,
    listName: 'Produits de JGB Solutions',
    label: 'Produits',
    headingStart: 'Nous créons aussi nos',
    headingHighlight: 'propres produits',
    intro:
      'En parallèle de nos projets clients, nous concevons, développons et exploitons nos propres applications, jeux et sites médias. Ils sont en ligne, gratuits, et montrent ce que nous pouvons réaliser pour vous.',
    builtWith: 'Réalisé avec',
    visit: (name: string) => `Visiter ${name}`,
    howWeBuilt: (name: string) => `Comment nous avons créé ${name}`,
    howWeBuiltIt: 'Comment nous l’avons créé',
  },
})

export const Route = createFileRoute('/products')({
  head: ({ match: { context } }) => {
    const { locale } = context
    const t = copy[locale]
    const products = productsFor(locale)
    return createPageSEO({
      title: t.title,
      description: t.description(products.map(product => product.title).join(', ')),
      path: '/products',
      locale,
      breadcrumbs: [{ name: t.label, path: '/products' }],
      jsonLd: [
        {
          '@type': 'ItemList',
          name: t.listName,
          itemListElement: products.map((product, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: productJsonLd(product, productKind(product.slug) ?? 'web-app', locale),
          })),
        },
      ],
    })
  },
  component: ProductsPage,
})

function ProductsPage() {
  const locale = useLocale()
  const t = copy[locale]
  const products = productsFor(locale)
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

        {products.map((product, index) => {
          const tone: SectionTone = index % 2 === 0 ? 'paper' : 'mist'
          const imageFirst = index % 2 === 0
          return (
            <Section key={product.slug} tone={tone} id={product.slug}>
              <article className='grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16'>
                <a
                  href={product.url}
                  target='_blank'
                  rel='noopener noreferrer'
                  className={cn(
                    'group block aspect-[4/3] overflow-hidden border border-ink/10',
                    !imageFirst && 'lg:order-2'
                  )}
                  tabIndex={-1}
                  aria-hidden
                >
                  <ResponsiveImage
                    src={product.image}
                    sizes='(min-width: 1024px) 50vw, 100vw'
                    alt=''
                    loading={index === 0 ? 'eager' : 'lazy'}
                    className='h-full w-full object-cover object-top transition-transform duration-500 motion-safe:group-hover:scale-105'
                  />
                </a>
                <div className='flex flex-col items-start gap-5'>
                  <p className='font-mono text-xs uppercase tracking-[0.2em] text-brand-strong'>
                    {product.category}
                  </p>
                  <h2 className='font-display text-4xl font-extrabold tracking-tight md:text-5xl'>
                    {product.title}
                  </h2>
                  <PlatformChips links={storeLinks(product.slug)} className={mutedText[tone]} />
                  <p className={cn('max-w-xl text-lg leading-relaxed', mutedText[tone])}>
                    {product.overview}
                  </p>
                  {product.services && product.services.length > 0 && (
                    <div className='flex flex-col gap-2'>
                      <p
                        className={cn(
                          'font-mono text-xs uppercase tracking-[0.2em]',
                          mutedText[tone]
                        )}
                      >
                        {t.builtWith}
                      </p>
                      <ul className='flex flex-wrap gap-2'>
                        {product.services.map(tech => (
                          <li key={tech} className='border border-ink/15 px-2.5 py-1 text-sm'>
                            {tech}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className='flex flex-col items-start gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center'>
                    {product.url && (
                      <a
                        href={product.url}
                        target='_blank'
                        rel='noopener noreferrer'
                        className={buttonStyles('ink')}
                      >
                        <Sweep>
                          {t.visit(product.title)} <ArrowUpRight className='h-4 w-4' aria-hidden />
                        </Sweep>
                      </a>
                    )}
                    <Link
                      to='/projects/$slug'
                      params={{ slug: product.slug }}
                      className={buttonStyles('outline')}
                      aria-label={t.howWeBuilt(product.title)}
                    >
                      <Sweep>
                        {t.howWeBuiltIt} <ArrowRight className='h-4 w-4' aria-hidden />
                      </Sweep>
                    </Link>
                    <GooglePlayBadge
                      name={product.title}
                      href={storeLinks(product.slug).googlePlay}
                    />
                    <AmazonAppstoreBadge href={storeLinks(product.slug).amazonAppstore} />
                  </div>
                </div>
              </article>
            </Section>
          )
        })}
      </main>
      <SiteFooter />
    </div>
  )
}
