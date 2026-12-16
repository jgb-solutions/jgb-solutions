import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react'
import { useId, useState } from 'react'
import type { CSSProperties } from 'react'
import type { SectionTone } from '@/components/site/section'
import { Container, Sweep, buttonStyles } from '@/components/site/section'
import { WhatsAppIcon } from '@/components/site/whatsapp-icon'
import { SITE } from '@/lib/constants'
import { defineCopy, useCopy, useLocale } from '@/lib/i18n'
import { offeredServices } from '@/lib/services'
import { cn } from '@/lib/utils'

const text = defineCopy({
  en: {
    title: 'Have a project in mind?',
    text: "Tell us what you need and we'll get back to you with a quote.",
    subject: 'New project',
    email: 'Email us',
    whatsapp: 'WhatsApp us',
    copy: 'Copy',
    copied: 'Copied',
    talk: 'Let’s talk',
    talkEmail: 'Let’s talk by email',
  },
  fr: {
    title: 'Un projet en tête ?',
    text: 'Dites-nous ce dont vous avez besoin : nous vous répondrons avec un devis.',
    subject: 'Nouveau projet',
    email: 'Écrivez-nous',
    whatsapp: 'Écrivez-nous sur WhatsApp',
    copy: 'Copier',
    copied: 'Copié',
    talk: 'Parlons-en',
    talkEmail: 'Parlons-en par courriel',
  },
})

/**
 * The "Have a project in mind?" band at the foot of every page: email and WhatsApp (no contact
 * form, by choice). Owner, 2026-12-15: "be creative with that section". The heading's words rise
 * in as the band scrolls in, a black disc's ring of our services turns with the scroll, and a
 * giant outlined "Let's talk" drifts across the bottom ("Contact band" in globals.css). Motion
 * follows the scroll only; reduced motion and browsers without scroll-driven animations get the
 * same band, still.
 */
export function ContactSection({ tone }: { tone: SectionTone }) {
  const t = useCopy(text)
  const locale = useLocale()
  const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent(t.subject)}`
  const onBrand = tone === 'brand'
  const services = offeredServices(locale).map(service => service.title)
  const ticker = Array.from({ length: 6 }, () => t.talk)

  return (
    <section
      id='contact'
      // Keep the heading clear of the sticky header when jumping to #contact
      className={cn(
        'contact-band relative isolate scroll-mt-16 overflow-hidden pt-20 pb-36 md:scroll-mt-20 md:pt-28 md:pb-48',
        onBrand ? 'bg-brand text-ink' : 'bg-ink text-paper'
      )}
    >
      <Container className='grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_auto] lg:gap-16'>
        <div className='flex flex-col items-start gap-8'>
          <h2 className='max-w-4xl font-display text-5xl font-extrabold leading-[0.95] tracking-tight text-balance md:text-7xl lg:text-8xl'>
            {t.title.split(' ').map((word, i) => (
              <span
                key={i}
                className='contact-word inline-block'
                style={{ '--w': String(i) } as CSSProperties}
              >
                {word}
                {/* Keep the space between words (inline-block drops trailing spaces) */}
                {i < t.title.split(' ').length - 1 && ' '}
              </span>
            ))}
          </h2>
          <p
            className={cn(
              'max-w-xl text-lg leading-relaxed md:text-xl',
              onBrand ? 'text-ink/85' : 'text-paper/90'
            )}
          >
            {t.text}
          </p>
          <div className='flex flex-col gap-3 sm:flex-row'>
            <a href={mailto} className={buttonStyles(onBrand ? 'ink' : 'brand')}>
              <Sweep>
                <Mail className='h-5 w-5' aria-hidden /> {t.email}
              </Sweep>
            </a>
            <a
              href={SITE.whatsappHref}
              target='_blank'
              rel='noopener noreferrer'
              className={buttonStyles('outline')}
            >
              <Sweep>
                <WhatsAppIcon className='h-5 w-5' /> {t.whatsapp}
              </Sweep>
            </a>
          </div>
          <CopyEmail onBrand={onBrand} />
        </div>
        <TalkDisc href={mailto} label={t.talkEmail} ring={services} onBrand={onBrand} />
      </Container>

      {/* A giant outlined "Let's talk" drifting across the foot of the band (decoration) */}
      <p
        aria-hidden
        className='contact-ticker pointer-events-none absolute bottom-4 left-0 -z-10 flex w-max gap-12 font-display text-8xl leading-none font-extrabold tracking-tight whitespace-nowrap select-none md:bottom-6 md:text-[11rem]'
      >
        {ticker.map((word, i) => (
          <span key={i} className={i % 2 ? undefined : 'contact-outline'}>
            {word}
          </span>
        ))}
      </p>
    </section>
  )
}

/**
 * A black disc with our services on a ring that turns with the scroll, around an arrow: one more
 * way to email us, big enough to hit with a thumb.
 */
function TalkDisc({
  href,
  label,
  ring,
  onBrand,
}: {
  href: string
  label: string
  ring: Array<string>
  onBrand: boolean
}) {
  const id = useId()
  const pathId = `contact-ring-${id.replaceAll(':', '')}`
  const line = `${ring.join(' • ')} • `
  return (
    <a
      href={href}
      aria-label={label}
      className={cn(
        'contact-disc group relative mx-auto hidden aspect-square w-72 shrink-0 rounded-full md:block lg:w-80',
        'focus-visible:outline-4 focus-visible:outline-offset-4',
        onBrand
          ? 'bg-ink text-paper focus-visible:outline-ink'
          : 'bg-brand text-ink focus-visible:outline-brand'
      )}
    >
      <svg
        viewBox='0 0 200 200'
        className='contact-ring absolute inset-0 h-full w-full'
        aria-hidden
      >
        <defs>
          <path id={pathId} d='M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0' />
        </defs>
        {/* Size by class, not fontSize: the prerender wrote fontSize="11" where the browser has
            font-size, and that made the whole page re-render after load (LCP 0.9 → 3.1 s) */}
        <text className='fill-current font-display text-[11px] font-bold tracking-[0.18em] uppercase'>
          <textPath href={`#${pathId}`} textLength='488' lengthAdjust='spacing'>
            {line}
          </textPath>
        </text>
      </svg>
      <span
        aria-hidden
        className={cn(
          'absolute inset-[30%] flex items-center justify-center rounded-full transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none',
          onBrand ? 'bg-brand text-ink' : 'bg-ink text-brand'
        )}
      >
        <ArrowUpRight className='h-12 w-12 transition-transform duration-500 group-hover:rotate-45 motion-reduce:transition-none' />
      </span>
    </a>
  )
}

/**
 * The address in large type with a Copy button: "Email us" opens the visitor's mail app, which does
 * nothing on computers without one set up.
 */
function CopyEmail({ onBrand }: { onBrand: boolean }) {
  const [copied, setCopied] = useState(false)
  const t = useCopy(text)

  async function copy() {
    try {
      await navigator.clipboard.writeText(SITE.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked: the address stays visible and selectable.
    }
  }

  return (
    <p className='flex flex-wrap items-center gap-x-4 gap-y-3'>
      <span className='contact-email font-display text-2xl font-bold tracking-tight select-all md:text-4xl'>
        {SITE.email}
      </span>
      <button
        type='button'
        onClick={copy}
        className={cn(
          'inline-flex min-h-9 items-center gap-1.5 border-2 px-3 py-1 text-sm font-semibold transition-colors',
          onBrand
            ? 'border-ink text-ink hover:bg-ink hover:text-brand'
            : 'border-paper text-paper hover:bg-paper hover:text-ink'
        )}
      >
        {copied ? (
          <Check className='h-4 w-4' aria-hidden />
        ) : (
          <Copy className='h-4 w-4' aria-hidden />
        )}
        {copied ? t.copied : t.copy}
      </button>
    </p>
  )
}
