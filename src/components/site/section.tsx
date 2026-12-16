import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type SectionTone = 'paper' | 'mist' | 'ink' | 'brand'

const toneClasses: Record<SectionTone, string> = {
  paper: 'bg-paper text-ink',
  mist: 'bg-mist text-ink',
  ink: 'bg-ink text-paper',
  brand: 'bg-brand text-ink',
}

/** Secondary text color that stays readable on each tone. */
export const mutedText: Record<SectionTone, string> = {
  paper: 'text-muted-ink',
  mist: 'text-muted-ink',
  ink: 'text-muted-paper',
  brand: 'text-ink/75',
}

interface SectionProps {
  children: ReactNode
  tone?: SectionTone
  id?: string
  className?: string
  /** Classes for the inner, width-limited container. */
  containerClassName?: string
}

/** A full-width color band with the content centered in the site's container. */
export function Section({
  children,
  tone = 'paper',
  id,
  className,
  containerClassName,
}: SectionProps) {
  return (
    <section id={id} className={cn(toneClasses[tone], 'py-20 md:py-28', className)}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  )
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-7xl px-6 md:px-10', className)}>{children}</div>
}

/** Small mono uppercase label above a section heading ("Our services"). */
export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('font-mono text-xs uppercase tracking-[0.2em] opacity-80', className)}>
      {children}
    </p>
  )
}

export type ButtonTone = 'brand' | 'ink' | 'paper' | 'outline'

/**
 * Each tone's colours, and the colours its hover sweep brings in (owner, 2026-12-15: buttons get
 * the hero buttons' animation on hover; filled ones fill from the left, outline ones from the
 * right). The sweep is a copy of the label on the new colours (`Sweep`), uncovered by a clip, so
 * every point of the button is one pair or the other and the label stays readable at every frame.
 */
const buttonToneClasses: Record<ButtonTone, string> = {
  brand: 'bg-brand text-ink [--sweep-bg:var(--color-ink)] [--sweep-fg:var(--color-paper)]',
  ink: 'bg-ink text-paper [--sweep-bg:var(--color-paper)] [--sweep-fg:var(--color-ink)]',
  paper: 'bg-paper text-ink [--sweep-bg:var(--color-brand)] [--sweep-fg:var(--color-ink)]',
  // Fills with its own line colour; the label takes the band's colour (--sweep-on, globals.css)
  outline: 'button-outline border-2 border-current',
}

/** Square, bold button styles for links and buttons. Put the label in `Sweep`. */
export function buttonStyles(tone: ButtonTone = 'brand', className?: string) {
  return cn(
    'button relative isolate inline-flex items-center justify-center gap-2 px-6 py-3.5 font-display text-sm font-bold uppercase tracking-wider focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
    buttonToneClasses[tone],
    className
  )
}

/** A button's label, plus the copy of it that sweeps in on hover and keyboard focus. */
export function Sweep({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <span aria-hidden className='button-sweep'>
        <span className='button-sweep-label'>{children}</span>
      </span>
    </>
  )
}

export const isDark = (tone: SectionTone) => tone === 'ink'

/** Label, heading and optional intro at the top of a section. */
export function SectionHeading({
  label,
  title,
  intro,
  tone,
}: {
  label: string
  title: string
  intro?: string
  tone: SectionTone
}) {
  return (
    <div className='flex max-w-2xl flex-col gap-4'>
      <SectionLabel
        className={isDark(tone) ? 'text-brand opacity-100' : 'text-brand-strong opacity-100'}
      >
        {label}
      </SectionLabel>
      <h2 className='font-display text-4xl font-extrabold leading-tight tracking-tight text-balance md:text-5xl'>
        {title}
      </h2>
      {intro && <p className={cn('text-lg leading-relaxed', mutedText[tone])}>{intro}</p>}
    </div>
  )
}
