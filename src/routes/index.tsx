import { createFileRoute } from '@tanstack/react-router'
import { HomeHero } from '@/components/home/home-hero'
import {
  HomeApps,
  HomeInsights,
  HomeProducts,
  HomeServices,
  HomeWork,
} from '@/components/home/home-sections'
import { ProcessSection } from '@/components/site/process-section'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { FEATURES } from '@/lib/features'
import { defineCopy } from '@/lib/i18n'
import { appCategory, playApps } from '@/lib/app-stores'
import { createPageSEO, playAppsJsonLd, websiteJsonLd } from '@/lib/seo'

const copy = defineCopy({
  en: {
    title: 'JGB Solutions - Websites, E-commerce, Mobile Apps & Social Media',
    description:
      'JGB Solutions designs and builds websites, Shopify online stores, mobile apps and social media for businesses, and makes its own products like JGB Tools. Based in Laval, Québec. Contact us for a quote.',
  },
  fr: {
    title: 'JGB Solutions - Sites web, commerce en ligne, applications mobiles et réseaux sociaux',
    description:
      'JGB Solutions conçoit et réalise des sites web, des boutiques en ligne Shopify, des applications mobiles et la gestion des réseaux sociaux pour les entreprises, et crée ses propres produits comme JGB Tools. Établie à Laval, au Québec. Contactez-nous pour un devis.',
  },
})

export const Route = createFileRoute('/')({
  head: ({ match: { context } }) => {
    const apps = playApps(context.locale)
    return createPageSEO({
      ...copy[context.locale],
      path: '/',
      locale: context.locale,
      jsonLd: [
        websiteJsonLd(context.locale),
        ...(apps.length > 0 ? [playAppsJsonLd(apps, appCategory)] : []),
      ],
    })
  },
  component: Home,
})

function Home() {
  return (
    <div className='flex min-h-screen flex-col'>
      <SiteHeader />
      <main id='main' className='flex-1'>
        <HomeHero tone='brand' />
        <HomeServices tone='paper' />
        <HomeProducts tone='ink' />
        <HomeWork tone='paper' />
        <ProcessSection tone='mist' />
        <HomeApps tone='ink' />
        {FEATURES.blog && <HomeInsights tone='paper' />}
      </main>
      <SiteFooter />
    </div>
  )
}
