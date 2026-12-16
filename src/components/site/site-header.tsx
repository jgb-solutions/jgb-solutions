import { Link } from '@tanstack/react-router'
import { Menu } from 'lucide-react'
import { Suspense, lazy, useState } from 'react'
import { LanguageSwitch } from '@/components/site/language-switch'
import { Logo } from '@/components/site/logo'
import { Container, Sweep, buttonStyles } from '@/components/site/section'
import { FEATURES } from '@/lib/features'
import { defineCopy, useCopy } from '@/lib/i18n'

// The menu's dialog code loads the first time it's opened (or when the button is pressed or hovered)
const loadMobileMenu = () => import('@/components/site/mobile-menu')
const MobileMenu = lazy(() => loadMobileMenu().then(m => ({ default: m.MobileMenu })))

export const headerCopy = defineCopy({
  en: {
    services: 'Services',
    products: 'Products',
    work: 'Work',
    about: 'About',
    insights: 'Insights',
    home: 'Home',
    homeLabel: 'JGB Solutions home',
    startProject: 'Start a project',
    skip: 'Skip to content',
    main: 'Main',
    openMenu: 'Open menu',
    menu: 'Menu',
    mobile: 'Mobile',
    close: 'Close',
  },
  fr: {
    services: 'Services',
    products: 'Produits',
    work: 'Réalisations',
    about: 'À propos',
    insights: 'Articles',
    home: 'Accueil',
    homeLabel: 'Accueil de JGB Solutions',
    startProject: 'Démarrer un projet',
    skip: 'Aller au contenu',
    main: 'Principal',
    openMenu: 'Ouvrir le menu',
    menu: 'Menu',
    mobile: 'Mobile',
    close: 'Fermer',
  },
})

// Pages join this list as the redesign builds them (see docs/PLAN-redesign.md).
export const NAV_LINKS = [
  { label: 'services', to: '/services' },
  { label: 'products', to: '/products' },
  { label: 'work', to: '/projects' },
  { label: 'about', to: '/about' },
  ...(FEATURES.blog ? ([{ label: 'insights', to: '/posts' }] as const) : []),
] as const

const navLinkClass =
  'font-display text-sm font-semibold uppercase tracking-wider text-paper/80 transition-colors hover:text-brand data-[status=active]:text-brand'

/** "Start a project" jumps to the contact band that ends every page (email and text message). */
export function StartProjectLink({
  className,
  onClick,
}: {
  className: string
  onClick?: () => void
}) {
  const t = useCopy(headerCopy)
  return (
    <a href='#contact' className={className} onClick={onClick}>
      <Sweep>{t.startProject}</Sweep>
    </a>
  )
}

export function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false)
  // Mounted once opened, so closing keeps the dialog's closing animation
  const [menuLoaded, setMenuLoaded] = useState(false)
  const t = useCopy(headerCopy)

  return (
    <>
      {/* For keyboard and screen-reader users: jump past the navigation */}
      <a
        href='#main'
        className='sr-only z-[60] bg-brand px-4 py-3 font-display text-sm font-bold uppercase tracking-wider text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4'
      >
        {t.skip}
      </a>
      <header className='sticky top-0 z-50 border-b border-ink-line bg-ink text-paper'>
        <Container className='flex h-16 items-center justify-between gap-6 md:h-20'>
          <Link to='/' aria-label={t.homeLabel} className='shrink-0'>
            <Logo className='h-6 md:h-7' />
          </Link>

          <nav aria-label={t.main} className='hidden items-center gap-7 lg:flex xl:gap-8'>
            {NAV_LINKS.map(link => (
              <Link key={link.to} to={link.to} className={navLinkClass}>
                {t[link.label]}
              </Link>
            ))}
            <LanguageSwitch className='text-paper' />
            <StartProjectLink className={buttonStyles('brand', 'py-3')} />
          </nav>

          <LanguageSwitch className='ml-auto text-paper lg:hidden' />
          <button
            type='button'
            className='-mr-2 p-2 lg:hidden'
            aria-label={t.openMenu}
            aria-haspopup='dialog'
            aria-expanded={isOpen}
            onPointerEnter={loadMobileMenu}
            onPointerDown={loadMobileMenu}
            onClick={() => {
              setMenuLoaded(true)
              setIsOpen(true)
            }}
          >
            <Menu className='h-6 w-6' />
          </button>
          {menuLoaded && (
            <Suspense fallback={null}>
              <MobileMenu open={isOpen} onOpenChange={setIsOpen} />
            </Suspense>
          )}
        </Container>
      </header>
    </>
  )
}
