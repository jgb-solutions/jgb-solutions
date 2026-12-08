import { ResponsiveImage } from '@/components/responsive-image'
import { Container } from '@/components/site/section'
import { defineCopy, useLocale } from '@/lib/i18n'

export type BeforeAfterPair = {
  label: string
  before: string
  after: string
  beforePhone: string
  afterPhone: string
}

const copy = defineCopy({
  en: {
    heading: 'Before and after',
    before: 'Before',
    after: 'After',
    alt: (name: string, label: string, when: 'before' | 'after', screen: 'desktop' | 'phone') =>
      `${name}, ${label.toLowerCase()} ${when === 'before' ? 'before' : 'after'} our work, on a ${
        screen === 'desktop' ? 'computer' : 'phone'
      }`,
  },
  fr: {
    heading: 'Avant et après',
    before: 'Avant',
    after: 'Après',
    alt: (name: string, label: string, when: 'before' | 'after', screen: 'desktop' | 'phone') =>
      `${name}, ${label.toLowerCase()} ${when === 'before' ? 'avant' : 'après'} notre travail, sur ${
        screen === 'desktop' ? 'ordinateur' : 'téléphone'
      }`,
  },
})

/**
 * Before and after pictures of the same pages. Wide screens see the desktop captures side by side;
 * phones see the phone captures side by side, so both stay readable. The hidden set isn't
 * downloaded (lazy images inside display: none never load).
 */
export function BeforeAfter({ name, pairs }: { name: string; pairs: Array<BeforeAfterPair> }) {
  const t = copy[useLocale()]
  return (
    <section className='bg-paper py-16 md:py-20' aria-labelledby='before-after'>
      <Container className='flex flex-col gap-12'>
        <h2 id='before-after' className='font-display text-3xl font-extrabold tracking-tight'>
          {t.heading}
        </h2>
        {pairs.map(pair => (
          <div key={pair.label} className='flex flex-col gap-4'>
            <h3 className='font-display text-xl font-bold'>{pair.label}</h3>
            <div className='grid grid-cols-2 gap-3 md:gap-6'>
              {(['before', 'after'] as const).map(when => (
                <figure key={when} className='flex flex-col gap-2'>
                  <figcaption className='font-mono text-xs uppercase tracking-[0.2em] text-muted-ink'>
                    {t[when]}
                  </figcaption>
                  <div className='hidden overflow-hidden border border-ink/10 bg-mist md:block'>
                    <ResponsiveImage
                      src={when === 'before' ? pair.before : pair.after}
                      sizes='(min-width: 1280px) 620px, 50vw'
                      alt={t.alt(name, pair.label, when, 'desktop')}
                      loading='lazy'
                      className='h-auto w-full'
                    />
                  </div>
                  <div className='overflow-hidden border border-ink/10 bg-mist md:hidden'>
                    <ResponsiveImage
                      src={when === 'before' ? pair.beforePhone : pair.afterPhone}
                      sizes='50vw'
                      alt={t.alt(name, pair.label, when, 'phone')}
                      loading='lazy'
                      className='h-auto w-full'
                    />
                  </div>
                </figure>
              ))}
            </div>
          </div>
        ))}
      </Container>
    </section>
  )
}
