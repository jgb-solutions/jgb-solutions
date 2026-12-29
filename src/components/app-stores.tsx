import type { StoreLinks } from '@/lib/app-stores'
import { amazonBadge, hasStoreLink, platforms, playBadge } from '@/lib/app-stores'
import { defineCopy, useCopy, useLocale } from '@/lib/i18n'
import { cn } from '@/lib/utils'

const copy = defineCopy({
  en: {
    availableOn: 'Available on',
    web: 'Web',
    getApp: 'Get the app',
    googlePlay: 'Get it on Google Play',
    appStore: 'Download on the App Store',
    getOnGooglePlay: (name: string) => `Get the ${name} app on Google Play`,
    trademark: 'Google Play and the Google Play logo are trademarks of Google LLC.',
  },
  fr: {
    availableOn: 'Disponible sur',
    web: 'Web',
    getApp: 'Télécharger l’application',
    googlePlay: 'Disponible sur Google Play',
    appStore: 'Télécharger dans l’App Store',
    getOnGooglePlay: (name: string) => `Téléchargez l’application ${name} sur Google Play`,
    trademark: 'Google Play et le logo Google Play sont des marques de commerce de Google LLC.',
  },
})

/**
 * Where a product runs (Web · Android · iOS), shown once it has an app in a store. Renders nothing
 * for web-only products.
 */
export function PlatformChips({ links, className }: { links: StoreLinks; className?: string }) {
  const t = useCopy(copy)
  const list = platforms(links)
  if (list.length === 0) return null
  return (
    <ul className={cn('flex flex-wrap gap-2', className)} aria-label={t.availableOn}>
      {list.map(platform => (
        <li
          key={platform}
          className='border border-current/30 px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.15em]'
        >
          {platform === 'iOS' ? (
            <span className='normal-case'>iOS</span>
          ) : platform === 'Web' ? (
            t.web
          ) : (
            platform
          )}
        </li>
      ))}
    </ul>
  )
}

/**
 * Google's official "Get it on Google Play" badge as a link to the product's store page, for the
 * product cards on /products. Shows only once the product has a Google Play link, so new apps get it
 * as soon as their link is in products.json. Google's artwork is used as is (no recolouring) at
 * 48 px high; its clear space (a quarter of its height, 12 px) comes from the gap around it in the
 * card's button row, so keep `gap-3` or more there.
 */
export function GooglePlayBadge({
  name,
  href,
  className,
}: {
  name: string
  href: string | null
  className?: string
}) {
  const t = useCopy(copy)
  const badge = playBadge(useLocale())
  if (!href) return null
  return (
    <a
      href={href}
      target='_blank'
      rel='noopener noreferrer'
      aria-label={t.getOnGooglePlay(name)}
      className={cn(
        'inline-block shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
        className
      )}
    >
      <img
        src={badge.src}
        alt=''
        width={badge.width}
        height={badge.height}
        loading='lazy'
        className='h-12 w-auto'
      />
    </a>
  )
}

/**
 * The official store badges (Google's and Apple's own artwork, in public/assets/images/badges/),
 * shown at the same height as the guidelines ask: 64 px, as wide and taller than the button above
 * them (owner, 2026-11-28: "make it bigger everywhere"). Renders nothing until a store link is in.
 */
export function StoreBadges({
  links,
  dark = false,
  className,
}: {
  links: StoreLinks
  /** On a dark background. */
  dark?: boolean
  className?: string
}) {
  const t = useCopy(copy)
  const badge = playBadge(useLocale())
  const amazon = amazonBadge(dark)
  if (!hasStoreLink(links)) return null
  return (
    <ul className={cn('flex flex-wrap items-center gap-4', className)} aria-label={t.getApp}>
      {links.googlePlay && (
        <li>
          <a href={links.googlePlay} target='_blank' rel='noopener noreferrer' className='block'>
            <img
              src={badge.src}
              alt={t.googlePlay}
              width={badge.width}
              height={badge.height}
              className='h-16 w-auto'
            />
          </a>
        </li>
      )}
      {links.amazonAppstore && (
        <li>
          <a
            href={links.amazonAppstore}
            target='_blank'
            rel='noopener noreferrer'
            className='block'
          >
            <img {...amazon} className='h-16 w-auto' />
          </a>
        </li>
      )}
      {links.appStore && (
        <li>
          <a href={links.appStore} target='_blank' rel='noopener noreferrer' className='block'>
            <img
              src='/assets/images/badges/app-store.svg'
              alt={t.appStore}
              width={120}
              height={40}
              className='h-16 w-auto'
            />
          </a>
        </li>
      )}
    </ul>
  )
}

/** Amazon's official badge as a link, the same height as GooglePlayBadge (48 px). */
export function AmazonAppstoreBadge({
  href,
  dark = false,
}: {
  href: string | null
  dark?: boolean
}) {
  if (!href) return null
  return (
    <a
      href={href}
      target='_blank'
      rel='noopener noreferrer'
      className='inline-block shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current'
    >
      <img {...amazonBadge(dark)} loading='lazy' className='h-12 w-auto' />
    </a>
  )
}

/** Google's trademark notice, shown wherever the Google Play badge or logo appears. */
export function PlayTrademark({ className }: { className?: string }) {
  const t = useCopy(copy)
  return <p className={className}>{t.trademark}</p>
}
