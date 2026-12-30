import { createFileRoute } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Container, SectionLabel } from '@/components/site/section'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { ANALYTICS_ENABLED } from '@/lib/analytics'
import { SITE } from '@/lib/constants'
import { defineCopy, frenchTypography as f, formatDate, useLocale } from '@/lib/i18n'
import { createPageSEO } from '@/lib/seo'

// Update this date (YYYY-MM-DD) whenever the policy text changes, in either language.
const LAST_UPDATED = '2026-12-29'

const copy = defineCopy({
  en: {
    title: 'Privacy Policy | JGB Solutions',
    description: ANALYTICS_ENABLED
      ? 'How JGB Solutions handles your information: no cookies, no forms and only anonymous visit counts on jgb.solutions. What we keep when you email or message us, and your rights.'
      : 'How JGB Solutions handles your information: no cookies, no analytics and no forms on jgb.solutions. What we keep when you email or message us, and your rights.',
    label: 'Privacy',
    heading: 'Privacy Policy',
    lastUpdated: (date: string) => `Last updated ${date}`,
  },
  fr: {
    title: 'Politique de confidentialité | JGB Solutions',
    description: ANALYTICS_ENABLED
      ? 'Comment JGB Solutions traite vos renseignements : aucun cookie, aucun formulaire et un simple décompte anonyme des visites sur jgb.solutions. Ce que nous conservons quand vous nous écrivez, et vos droits.'
      : 'Comment JGB Solutions traite vos renseignements : aucun cookie, aucune mesure d’audience et aucun formulaire sur jgb.solutions. Ce que nous conservons quand vous nous écrivez, et vos droits.',
    label: 'Confidentialité',
    heading: 'Politique de confidentialité',
    lastUpdated: (date: string) => `Dernière mise à jour : ${date}`,
  },
})

export const Route = createFileRoute('/privacy')({
  head: ({ match: { context } }) => {
    const t = copy[context.locale]
    return createPageSEO({
      title: t.title,
      description: t.description,
      path: '/privacy',
      locale: context.locale,
      breadcrumbs: [{ name: t.label, path: '/privacy' }],
    })
  },
  component: PrivacyPage,
})

function PolicySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className='flex flex-col gap-4'>
      <h2 className='font-display text-2xl font-bold'>{title}</h2>
      <div className='flex flex-col gap-4 leading-relaxed text-muted-ink'>{children}</div>
    </section>
  )
}

const linkClass = 'font-medium text-brand-strong underline underline-offset-2 hover:text-ink'

function PrivacyPage() {
  const locale = useLocale()
  const t = copy[locale]
  return (
    <div className='flex min-h-screen flex-col'>
      <SiteHeader />
      <main id='main' className='flex-1'>
        <section className='bg-ink py-16 text-paper md:py-20'>
          <Container className='flex flex-col gap-5'>
            <SectionLabel className='text-brand opacity-100'>{t.label}</SectionLabel>
            <h1 className='font-display text-5xl font-extrabold tracking-tight text-balance md:text-6xl'>
              {t.heading}
            </h1>
            <p className='font-mono text-xs uppercase tracking-[0.15em] text-muted-paper'>
              {t.lastUpdated(formatDate(LAST_UPDATED, locale))}
            </p>
          </Container>
        </section>

        <Container className='py-16 md:py-20'>
          <div className='flex max-w-3xl flex-col gap-12 text-lg'>
            {locale === 'fr' ? <FrenchPolicy /> : <EnglishPolicy />}
          </div>
        </Container>
      </main>
      <SiteFooter />
    </div>
  )
}

/** The policy in English. */
function EnglishPolicy() {
  return (
    <>
      <p className='text-xl leading-relaxed'>
        JGB Solutions is a web and mobile studio in {SITE.location}. This policy covers
        jgb.solutions; our products have their own.
      </p>

      <PolicySection title='What we collect, and why'>
        <p>
          {ANALYTICS_ENABLED
            ? "Browsing: no cookies, advertising trackers or ads. We count visits with Cloudflare's cookieless page statistics."
            : 'Browsing: no cookies, analytics, trackers or ads.'}{' '}
          If you email or text us, we receive your name, contact details and message, to reply,
          quote and do your project. We never sell them or share them for marketing.
        </p>
      </PolicySection>

      <PolicySection title='Cookies and your device'>
        <p>No cookies. Your language choice may be stored in your browser.</p>
      </PolicySection>

      <PolicySection title='Who receives data'>
        <p>
          Vercel hosts the site and sees your IP address and browser (
          <a
            href='https://vercel.com/legal/privacy-policy'
            target='_blank'
            rel='noopener noreferrer'
            className={linkClass}
          >
            policy
          </a>
          ).{ANALYTICS_ENABLED ? ' Cloudflare receives the page statistics.' : ''} Our email
          provider stores your messages.
        </p>
      </PolicySection>

      <PolicySection title='How long we keep it'>
        <p>As long as we work together and for our business records.</p>
      </PolicySection>

      <PolicySection title='Your choices and rights'>
        <p>Ask to see, correct or delete your information; we answer within 30 days.</p>
      </PolicySection>

      <PolicySection title='Changes'>
        <p>We update this page and its date if our practices change, and before showing any ads.</p>
      </PolicySection>

      <PolicySection title='Contact'>
        <p>
          The person in charge of protecting personal information:{' '}
          <a href={`mailto:${SITE.email}`} className={linkClass}>
            {SITE.email}
          </a>
        </p>
      </PolicySection>
    </>
  )
}

/** The policy in French (the same policy; French spacing applied with `f`). */
function FrenchPolicy() {
  return (
    <>
      <p className='text-xl leading-relaxed'>
        {f(
          'JGB Solutions est un studio web et mobile établi à Laval, au Québec. Cette politique s’applique à jgb.solutions; nos produits ont la leur.'
        )}
      </p>

      <PolicySection title='Ce que nous recueillons, et pourquoi'>
        <p>
          {f(
            ANALYTICS_ENABLED
              ? 'Navigation : aucun cookie, traceur publicitaire ni publicité. Nous comptons les visites avec les statistiques de pages sans cookies de Cloudflare.'
              : 'Navigation : aucun cookie, aucune mesure d’audience, aucun traceur ni aucune publicité.'
          )}{' '}
          {f(
            'Si vous nous écrivez par e-mail ou par texto, nous recevons votre nom, vos coordonnées et votre message, pour vous répondre, préparer un devis et réaliser votre projet. Nous ne les vendons jamais et ne les partageons pas à des fins de marketing.'
          )}
        </p>
      </PolicySection>

      <PolicySection title='Cookies et appareil'>
        <p>
          {f('Aucun cookie. Votre choix de langue peut être enregistré dans votre navigateur.')}
        </p>
      </PolicySection>

      <PolicySection title='Qui reçoit des données'>
        <p>
          {f('Vercel héberge le site et voit votre adresse IP et votre navigateur')} (
          <a
            href='https://vercel.com/legal/privacy-policy'
            target='_blank'
            rel='noopener noreferrer'
            className={linkClass}
            hrefLang='en'
          >
            {f('politique de confidentialité')}
          </a>
          ).{ANALYTICS_ENABLED ? f(' Cloudflare reçoit les statistiques de pages.') : ''}{' '}
          {f('Notre fournisseur de messagerie conserve vos messages.')}
        </p>
      </PolicySection>

      <PolicySection title='Durée de conservation'>
        <p>{f('Pendant notre collaboration et pour nos dossiers d’entreprise.')}</p>
      </PolicySection>

      <PolicySection title='Vos choix et vos droits'>
        <p>
          {f(
            'Vous pouvez demander à consulter, corriger ou supprimer vos renseignements; nous répondons dans un délai de 30 jours.'
          )}
        </p>
      </PolicySection>

      <PolicySection title='Modifications'>
        <p>
          {f(
            'Nous mettons cette page et sa date à jour si nos pratiques changent, et avant d’afficher la moindre publicité.'
          )}
        </p>
      </PolicySection>

      <PolicySection title='Nous joindre'>
        <p>
          {f('Personne responsable de la protection des renseignements personnels :')}{' '}
          <a href={`mailto:${SITE.email}`} className={linkClass}>
            {SITE.email}
          </a>
        </p>
      </PolicySection>
    </>
  )
}
