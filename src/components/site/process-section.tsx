import type { SectionTone } from '@/components/site/section'
import { Section, SectionHeading, mutedText } from '@/components/site/section'
import { defineCopy, useCopy } from '@/lib/i18n'
import { cn } from '@/lib/utils'

const copy = defineCopy({
  en: {
    label: 'How we work',
    title: 'From first call to launch',
    steps: [
      {
        title: 'Discovery',
        text: 'A call about your business, your customers and what you need. You get a clear proposal and a quote.',
      },
      {
        title: 'Design',
        text: 'We design the pages or screens and refine them with you before building anything.',
      },
      {
        title: 'Build',
        text: 'Fast, mobile-first and easy for your team to update.',
      },
      {
        title: 'Launch & support',
        text: 'We put it live, show you how it works and stay available for changes.',
      },
    ],
  },
  fr: {
    label: 'Notre méthode',
    title: 'Du premier appel au lancement',
    steps: [
      {
        title: 'Découverte',
        text: 'Un appel pour parler de votre entreprise, de vos clients et de vos besoins. Vous recevez une proposition claire et un devis.',
      },
      {
        title: 'Design',
        text: 'Nous concevons les pages ou les écrans et les peaufinons avec vous avant de développer quoi que ce soit.',
      },
      {
        title: 'Développement',
        text: 'Rapide, pensé d’abord pour le mobile et facile à mettre à jour par votre équipe.',
      },
      {
        title: 'Lancement et suivi',
        text: 'Nous mettons en ligne, vous montrons comment tout fonctionne et restons disponibles pour les changements.',
      },
    ],
  },
})

export function ProcessSection({ tone }: { tone: SectionTone }) {
  const t = useCopy(copy)
  return (
    <Section tone={tone} id='process' containerClassName='flex flex-col gap-12'>
      <SectionHeading tone={tone} label={t.label} title={t.title} />
      <ol className='grid grid-cols-1 gap-px bg-ink/10 sm:grid-cols-2 lg:grid-cols-4'>
        {t.steps.map((step, i) => (
          <li
            key={step.title}
            className={cn(
              'flex flex-col gap-4 p-8',
              tone === 'ink' ? 'bg-ink-soft' : tone === 'mist' ? 'bg-mist' : 'bg-paper'
            )}
          >
            <span className='font-display text-5xl font-extrabold text-brand'>
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3 className='font-display text-xl font-bold'>{step.title}</h3>
            <p className={cn('leading-relaxed', mutedText[tone])}>{step.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}

export { copy as processCopy }
