import { createFileRoute } from '@tanstack/react-router'
import { HomeHero } from '@/components/home/home-hero'
import {
  SignalApps,
  SignalProcess,
  SignalProducts,
  SignalServices,
  SignalWork,
  WaveSeam,
} from '@/components/home/signal'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { defineCopy } from '@/lib/i18n'
import { appCategory, playApps } from '@/lib/app-stores'
import { createPageSEO, playAppsJsonLd, websiteJsonLd } from '@/lib/seo'

const copy = defineCopy({
  en: {
    title: 'JGB Solutions - Websites, E-commerce, Mobile Apps & Social Media',
    description:
      'JGB Solutions designs and builds websites, Shopify online stores, mobile apps and social media for businesses, and makes its own products like Tools and Cinetta. Based in Laval, Québec. Contact us for a quote.',
  },
  fr: {
    title: 'JGB Solutions - Sites web, commerce en ligne, applications mobiles et réseaux sociaux',
    description:
      'JGB Solutions conçoit et réalise des sites web, des boutiques en ligne Shopify, des applications mobiles et la gestion des réseaux sociaux pour les entreprises, et crée ses propres produits comme Tools et Cinetta. Établie à Laval, au Québec. Contactez-nous pour un devis.',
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
        <HomeHero />
        {/* Homepage option 1, "Signal": black and orange bands joined by drifting waves */}
        <SignalServices />
        <WaveSeam from='ink' to='brand' />
        <SignalProducts />
        <WaveSeam from='brand' to='ink' />
        <SignalWork />
        <WaveSeam from='ink' to='brand' />
        <SignalProcess />
        <WaveSeam from='brand' to='ink' />
        <SignalApps />
        <WaveSeam from='ink' to='brand' />
      </main>
      <SiteFooter />
    </div>
  )
}
