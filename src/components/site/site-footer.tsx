import { Link, useRouterState } from '@tanstack/react-router'
import { Instagram, Linkedin } from '@/components/site/brand-icons'
import { ContactSection } from '@/components/site/contact-section'
import { LanguageSwitch } from '@/components/site/language-switch'
import { Logo } from '@/components/site/logo'
import { Container, SectionLabel } from '@/components/site/section'
import { ShareButtons } from '@/components/site/share-buttons'
import { SITE, SOCIAL } from '@/lib/constants'
import { FEATURES } from '@/lib/features'
import { defineCopy, useLocale } from '@/lib/i18n'
import { offeredServices } from '@/lib/services'
import { isShareable } from '@/lib/share'

const copy = defineCopy({
  en: {
    homeLabel: 'JGB Solutions home',
    tagline: 'Websites, mobile apps and social media for businesses, and products of our own.',
    services: 'Services',
    company: 'Company',
    about: 'About',
    products: 'Products',
    work: 'Work',
    insights: 'Insights',
    contact: 'Contact',
    rights: 'All rights reserved.',
    privacy: 'Privacy',
    madeIn: `Made in ${SITE.location}.`,
    share: 'Share',
    shareThisPage: 'Share this page',
  },
  fr: {
    homeLabel: 'Accueil de JGB Solutions',
    tagline:
      'Sites web, applications mobiles et réseaux sociaux pour les entreprises, et nos propres produits.',
    services: 'Services',
    company: 'Entreprise',
    about: 'À propos',
    products: 'Produits',
    work: 'Réalisations',
    insights: 'Articles',
    contact: 'Contact',
    rights: 'Tous droits réservés.',
    privacy: 'Confidentialité',
    madeIn: 'Conçu à Laval (Québec).',
    share: 'Partager',
    shareThisPage: 'Partager cette page',
  },
})

const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: SOCIAL.linkedin, icon: Linkedin },
  { label: 'Instagram', href: SOCIAL.instagram, icon: Instagram },
]

const headingClass = 'font-mono text-xs uppercase tracking-[0.2em] text-brand'
const linkClass = 'text-muted-paper transition-colors hover:text-paper'

/**
 * The bottom of every page: the share band (every shareable page; `share={false}` turns it off),
 * the contact band (`#contact`, which every "Start a project" link targets) and the footer itself.
 */
export function SiteFooter({ share = true }: { share?: boolean }) {
  const locale = useLocale()
  const t = copy[locale]
  return (
    <>
      {share && <ShareBand />}
      <ContactSection tone='brand' />
      <footer className='bg-ink text-paper'>
        <Container className='grid grid-cols-1 gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4'>
          <div className='flex flex-col gap-5'>
            <Link to='/' aria-label={t.homeLabel}>
              <Logo className='h-7' />
            </Link>
            <p className='max-w-xs text-sm leading-relaxed text-muted-paper'>{t.tagline}</p>
          </div>

          <div className='flex flex-col gap-4'>
            <h2 className={headingClass}>{t.services}</h2>
            <ul className='flex flex-col gap-2 text-sm'>
              {offeredServices(locale).map(service => (
                <li key={service.slug}>
                  <Link to='/services/$slug' params={{ slug: service.slug }} className={linkClass}>
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className='flex flex-col gap-4'>
            <h2 className={headingClass}>{t.company}</h2>
            <ul className='flex flex-col gap-2 text-sm'>
              <li>
                <Link to='/about' className={linkClass}>
                  {t.about}
                </Link>
              </li>
              <li>
                <Link to='/products' className={linkClass}>
                  {t.products}
                </Link>
              </li>
              <li>
                <Link to='/projects' className={linkClass}>
                  {t.work}
                </Link>
              </li>
              {FEATURES.blog && (
                <li>
                  <Link to='/posts' className={linkClass}>
                    {t.insights}
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div className='flex flex-col gap-4'>
            <h2 className={headingClass}>{t.contact}</h2>
            <ul className='flex flex-col gap-2 text-sm'>
              <li>
                <a href={`mailto:${SITE.email}`} className={linkClass}>
                  {SITE.email}
                </a>
              </li>
              <li>
                <a
                  href={SITE.whatsappHref}
                  target='_blank'
                  rel='noopener noreferrer'
                  className={linkClass}
                >
                  {SITE.phone}
                </a>
              </li>
            </ul>
            <div className='flex gap-2'>
              {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label={label}
                  className='border border-ink-line p-2.5 text-muted-paper transition-colors hover:border-brand hover:text-brand'
                >
                  <Icon className='h-4 w-4' />
                </a>
              ))}
            </div>
          </div>
        </Container>

        <div className='border-t border-ink-line'>
          <Container className='flex flex-col gap-2 py-6 text-xs text-muted-paper sm:flex-row sm:justify-between'>
            <p>
              © {new Date().getFullYear()} {SITE.name}. {t.rights}
            </p>
            <div className='flex flex-wrap items-center gap-x-4 gap-y-2'>
              <LanguageSwitch />
              <Link to='/privacy' className='hover:text-paper'>
                {t.privacy}
              </Link>
              <span>{t.madeIn}</span>
            </div>
          </Container>
        </div>
      </footer>
    </>
  )
}

/** "Share this page", with the page's own title (from its head) as the text that goes with the link. */
function ShareBand() {
  const t = copy[useLocale()]
  const { path, title } = useRouterState({
    select: state => {
      const match = state.matches.at(-1)
      const meta = (match?.meta ?? []) as Array<{ title?: string } | undefined>
      return {
        path: state.location.pathname,
        title: meta.find(tag => tag?.title)?.title ?? SITE.name,
      }
    },
  })
  if (!isShareable(path)) return null

  return (
    <section className='border-t border-ink/10 bg-paper py-8 text-ink' aria-label={t.share}>
      <Container className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <SectionLabel className='text-brand-strong opacity-100'>{t.shareThisPage}</SectionLabel>
        <ShareButtons path={path} title={title} />
      </Container>
    </section>
  )
}
