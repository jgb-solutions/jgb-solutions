import { useRouterState } from '@tanstack/react-router'
import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Locale } from '@/lib/i18n'
import { LOCALE_STORAGE_KEY, defineCopy, frenchText, localizePath, useLocale } from '@/lib/i18n'
import { cn } from '@/lib/utils'

const copy = defineCopy({
  en: {
    label: 'Language',
    switchTo: 'Lire cette page en français',
  },
  fr: {
    label: 'Langue',
    switchTo: 'Read this page in English',
  },
})

/** The one-time note on English pages for French browsers, written in French. */
const SUGGESTION = frenchText({
  text: 'Ce site existe aussi en français.',
  link: 'Voir cette page en français',
  close: 'Fermer',
})

const NAMES: Record<Locale, { short: string; long: string }> = {
  en: { short: 'EN', long: 'English' },
  fr: { short: 'FR', long: 'Français' },
}

/** The current page's path without its language (`/fr/a-propos#team` → `/about#team`). */
function useCurrentPage() {
  return useRouterState({
    select: state => `${state.location.pathname}${state.location.searchStr}`,
  })
}

/** Remembers the visitor's choice, so the one-time suggestion below never shows again. */
function remember(locale: Locale) {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
    // Storage blocked: the switch still works, it just isn't remembered.
  }
}

/**
 * EN | FR, in the header and the footer: a plain link to the same page in the other language
 * (a full page load of its prerendered HTML). Nothing ever redirects by browser language.
 */
export function LanguageSwitch({ className }: { className?: string }) {
  const locale = useLocale()
  const page = useCurrentPage()
  const t = copy[locale]

  return (
    <ul
      aria-label={t.label}
      className={cn('flex items-center font-mono text-xs uppercase tracking-[0.15em]', className)}
    >
      {(['en', 'fr'] as const).map((option, index) => (
        <li key={option} className='flex items-center'>
          {index > 0 && (
            <span aria-hidden className='px-1.5 opacity-40'>
              |
            </span>
          )}
          {option === locale ? (
            <span aria-current='true' className='font-semibold text-brand'>
              <abbr title={NAMES[option].long} className='no-underline'>
                {NAMES[option].short}
              </abbr>
            </span>
          ) : (
            <a
              href={localizePath(page, option)}
              hrefLang={option}
              lang={option}
              title={t.switchTo}
              onClick={() => remember(option)}
              className='opacity-75 transition-opacity hover:text-brand hover:opacity-100'
            >
              {NAMES[option].short}
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}

/**
 * A small, one-time note at the top of English pages when the browser's first language is French
 * ("Ce site existe aussi en français."). Shown after load only, never redirects, and gone for good
 * once the visitor follows it, closes it or uses the switcher. Not the other way round: a reader
 * on a French page came there on purpose (a French search or link).
 */
export function LanguageSuggestion() {
  const locale = useLocale()
  const page = useCurrentPage()
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (locale !== 'en') return
    try {
      if (localStorage.getItem(LOCALE_STORAGE_KEY)) return
    } catch {
      return
    }
    const preferred = navigator.languages.at(0) ?? navigator.language
    if (preferred.toLowerCase().startsWith('fr')) setShow(true)
  }, [locale])

  if (!show || locale !== 'en') return null

  const dismiss = () => {
    remember('en')
    setShow(false)
  }

  return (
    <div lang='fr' className='bg-ink text-paper'>
      <div className='mx-auto flex w-full max-w-7xl items-center gap-3 px-6 py-2.5 text-sm md:px-10'>
        <p className='flex flex-1 flex-wrap items-baseline gap-x-3 gap-y-1'>
          <span className='text-muted-paper'>{SUGGESTION.text}</span>
          <a
            href={localizePath(page, 'fr')}
            hrefLang='fr'
            onClick={() => remember('fr')}
            className='font-semibold text-brand underline-offset-4 hover:underline'
          >
            {SUGGESTION.link}
          </a>
        </p>
        <button
          type='button'
          onClick={dismiss}
          aria-label={SUGGESTION.close}
          className='-mr-1 p-1 text-muted-paper hover:text-paper'
        >
          <X className='h-4 w-4' aria-hidden />
        </button>
      </div>
    </div>
  )
}
