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
const LAST_UPDATED = '2026-11-04'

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
        {ANALYTICS_ENABLED
          ? "The short version: jgb.solutions doesn't use cookies or advertising trackers, and it has no forms. We count visits anonymously, and we only receive information about you when you contact us yourself."
          : "The short version: jgb.solutions doesn't use cookies, analytics or any tracking, and it has no forms. We only receive information about you when you contact us yourself."}
      </p>

      <PolicySection title='Who we are'>
        <p>
          JGB Solutions is a web and mobile studio based in {SITE.location}. This policy covers this
          website, jgb.solutions. Our products (such as JGB Tools) have their own privacy policies
          on their own sites.
        </p>
      </PolicySection>

      <PolicySection title='What we collect'>
        <p>
          <strong className='text-ink'>When you browse the site:</strong> nothing that identifies
          you. We don't set cookies and we don't use advertising tools.{' '}
          {ANALYTICS_ENABLED
            ? 'We count page views and measure how fast pages load with Cloudflare Web Analytics, which works without cookies and without building a profile of you (see below).'
            : "We don't use analytics and we don't load trackers from other companies."}{' '}
          Our fonts and images are served from our own domains.
        </p>
        <p>
          <strong className='text-ink'>When you contact us</strong> by email or WhatsApp, we receive
          what you send: usually your name, your email address or phone number, and your message. We
          use it only to reply, to prepare a quote and to work on your project. We keep it for as
          long as we work together and for our business records, and we never sell it or share it
          for marketing.
        </p>
      </PolicySection>

      <PolicySection title='Services we rely on'>
        <p>
          <strong className='text-ink'>Hosting:</strong> the site runs on Vercel. Like any web
          server, Vercel processes technical information such as your IP address and browser type to
          deliver pages and protect the site from abuse. See{' '}
          <a
            href='https://vercel.com/legal/privacy-policy'
            target='_blank'
            rel='noopener noreferrer'
            className={linkClass}
          >
            Vercel's privacy policy
          </a>
          .
        </p>
        {ANALYTICS_ENABLED && (
          <p>
            <strong className='text-ink'>Analytics:</strong> Cloudflare Web Analytics counts page
            views and page speed. It doesn't use cookies, local storage or fingerprinting, and it
            doesn't track you across sites. See{' '}
            <a
              href='https://www.cloudflare.com/web-analytics/'
              target='_blank'
              rel='noopener noreferrer'
              className={linkClass}
            >
              how Cloudflare Web Analytics works
            </a>{' '}
            and{' '}
            <a
              href='https://www.cloudflare.com/privacypolicy/'
              target='_blank'
              rel='noopener noreferrer'
              className={linkClass}
            >
              Cloudflare's privacy policy
            </a>
            .
          </p>
        )}
        <p>
          <strong className='text-ink'>WhatsApp:</strong> if you message us on WhatsApp, your
          conversation goes through WhatsApp (Meta), and{' '}
          <a
            href='https://www.whatsapp.com/legal/privacy-policy'
            target='_blank'
            rel='noopener noreferrer'
            className={linkClass}
          >
            WhatsApp's privacy policy
          </a>{' '}
          applies.
        </p>
        <p>
          <strong className='text-ink'>Email:</strong> messages to {SITE.email} are stored by our
          email provider so we can read and answer them.
        </p>
      </PolicySection>

      <PolicySection title='Advertising'>
        <p>
          We don't show ads on jgb.solutions. If that changes, we'll update this page before any ads
          appear.
        </p>
      </PolicySection>

      <PolicySection title='Your rights'>
        <p>
          You can ask us what information we have about you, ask us to correct it, or ask us to
          delete it. Write to{' '}
          <a href={`mailto:${SITE.email}`} className={linkClass}>
            {SITE.email}
          </a>{' '}
          and we'll answer within 30 days. The same address reaches the person in charge of
          protecting personal information at JGB Solutions.
        </p>
      </PolicySection>

      <PolicySection title='Changes to this policy'>
        <p>
          If we change how we handle information, we'll update this page and the date at the top.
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
          ANALYTICS_ENABLED
            ? 'En bref : jgb.solutions n’utilise ni cookies ni traceurs publicitaires, et ne comporte aucun formulaire. Nous comptons les visites de façon anonyme, et nous ne recevons de renseignements sur vous que si vous nous contactez vous-même.'
            : 'En bref : jgb.solutions n’utilise ni cookies, ni outil de mesure d’audience, ni aucun traceur, et ne comporte aucun formulaire. Nous ne recevons de renseignements sur vous que si vous nous contactez vous-même.'
        )}
      </p>

      <PolicySection title='Qui nous sommes'>
        <p>
          {f(
            `JGB Solutions est un studio web et mobile établi à Laval, au Québec. Cette politique s’applique à ce site, jgb.solutions. Nos produits (comme JGB Tools) ont leur propre politique de confidentialité sur leur site.`
          )}
        </p>
      </PolicySection>

      <PolicySection title='Ce que nous recueillons'>
        <p>
          <strong className='text-ink'>{f('Quand vous naviguez sur le site :')}</strong>{' '}
          {f(
            'rien qui permette de vous identifier. Nous ne déposons aucun cookie et n’utilisons aucun outil publicitaire.'
          )}{' '}
          {f(
            ANALYTICS_ENABLED
              ? 'Nous comptons les pages vues et mesurons la vitesse de chargement avec Cloudflare Web Analytics, qui fonctionne sans cookies et sans établir de profil à votre sujet (voir plus bas).'
              : 'Nous n’utilisons aucun outil de mesure d’audience et ne chargeons aucun traceur d’autres entreprises.'
          )}{' '}
          {f('Nos polices et nos images sont servies depuis nos propres domaines.')}
        </p>
        <p>
          <strong className='text-ink'>{f('Quand vous nous contactez')}</strong>{' '}
          {f(
            'par courriel ou par WhatsApp, nous recevons ce que vous nous envoyez : généralement votre nom, votre adresse courriel ou votre numéro de téléphone, et votre message. Nous nous en servons uniquement pour vous répondre, préparer un devis et travailler sur votre projet. Nous le conservons pendant notre collaboration et pour nos dossiers d’entreprise, et nous ne le vendons jamais ni ne le partageons à des fins de marketing.'
          )}
        </p>
      </PolicySection>

      <PolicySection title='Les services sur lesquels nous nous appuyons'>
        <p>
          <strong className='text-ink'>{f('Hébergement :')}</strong>{' '}
          {f(
            'le site est hébergé par Vercel. Comme tout serveur web, Vercel traite des données techniques, comme votre adresse IP et le type de votre navigateur, pour afficher les pages et protéger le site contre les abus. Consultez'
          )}{' '}
          <a
            href='https://vercel.com/legal/privacy-policy'
            target='_blank'
            rel='noopener noreferrer'
            className={linkClass}
            hrefLang='en'
          >
            {f('la politique de confidentialité de Vercel')}
          </a>
          .
        </p>
        {ANALYTICS_ENABLED && (
          <p>
            <strong className='text-ink'>{f('Mesure d’audience :')}</strong>{' '}
            {f(
              'Cloudflare Web Analytics compte les pages vues et mesure leur vitesse. Il n’utilise ni cookies, ni stockage local, ni empreinte numérique, et ne vous suit pas d’un site à l’autre. Voir'
            )}{' '}
            <a
              href='https://www.cloudflare.com/web-analytics/'
              target='_blank'
              rel='noopener noreferrer'
              className={linkClass}
            >
              {f('le fonctionnement de Cloudflare Web Analytics')}
            </a>{' '}
            {f('et')}{' '}
            <a
              href='https://www.cloudflare.com/privacypolicy/'
              target='_blank'
              rel='noopener noreferrer'
              className={linkClass}
            >
              {f('la politique de confidentialité de Cloudflare')}
            </a>
            .
          </p>
        )}
        <p>
          <strong className='text-ink'>{f('WhatsApp :')}</strong>{' '}
          {f(
            'si vous nous écrivez sur WhatsApp, votre conversation passe par WhatsApp (Meta), et c’est'
          )}{' '}
          <a
            href='https://www.whatsapp.com/legal/privacy-policy'
            target='_blank'
            rel='noopener noreferrer'
            className={linkClass}
          >
            {f('la politique de confidentialité de WhatsApp')}
          </a>{' '}
          {f('qui s’applique.')}
        </p>
        <p>
          <strong className='text-ink'>{f('Courriel :')}</strong>{' '}
          {f(
            `les messages envoyés à ${SITE.email} sont conservés par notre fournisseur de messagerie pour que nous puissions les lire et y répondre.`
          )}
        </p>
      </PolicySection>

      <PolicySection title='Publicité'>
        <p>
          {f(
            'Nous n’affichons aucune publicité sur jgb.solutions. Si cela devait changer, nous mettrions cette page à jour avant l’apparition de toute publicité.'
          )}
        </p>
      </PolicySection>

      <PolicySection title='Vos droits'>
        <p>
          {f(
            'Vous pouvez nous demander quels renseignements nous détenons à votre sujet, les faire corriger ou les faire supprimer. Écrivez à'
          )}{' '}
          <a href={`mailto:${SITE.email}`} className={linkClass}>
            {SITE.email}
          </a>
          {'\u00A0'}
          {f(
            ': nous vous répondrons dans un délai de 30 jours. La même adresse permet de joindre la personne responsable de la protection des renseignements personnels chez JGB Solutions.'
          )}
        </p>
      </PolicySection>

      <PolicySection title='Modifications de cette politique'>
        <p>
          {f(
            'Si nous changeons notre façon de traiter les renseignements, nous mettrons cette page à jour, ainsi que la date indiquée en haut.'
          )}
        </p>
      </PolicySection>
    </>
  )
}
