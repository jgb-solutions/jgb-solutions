import { Link } from '@tanstack/react-router'
import type { allProjects } from 'content-collections'
import { defineCopy, useCopy } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { ResponsiveImage } from '@/components/responsive-image'

/** Only what a card shows, so lists don't ship whole write-ups to the browser. */
export type ProjectCardData = Pick<
  (typeof allProjects)[number],
  'slug' | 'title' | 'category' | 'year' | 'image'
>

interface ProjectCardProps {
  project: ProjectCardData
  /** Tag the card as one of our own products instead of client work. */
  isProduct?: boolean
  className?: string
}

const copy = defineCopy({
  en: { screenshot: (name: string) => `${name} screenshot`, ourProduct: 'Our product' },
  fr: { screenshot: (name: string) => `Capture d’écran de ${name}`, ourProduct: 'Notre produit' },
})

export function ProjectCard({ project, isProduct = false, className }: ProjectCardProps) {
  const t = useCopy(copy)
  return (
    <Link
      to='/projects/$slug'
      params={{ slug: project.slug }}
      className={cn('group flex flex-col gap-4', className)}
    >
      <div className='relative aspect-[4/3] overflow-hidden border border-ink/10 bg-mist'>
        <ResponsiveImage
          src={project.image || '/placeholder.svg'}
          sizes='(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'
          alt={t.screenshot(project.title)}
          loading='lazy'
          className='h-full w-full object-cover object-top transition-transform duration-500 motion-safe:group-hover:scale-105'
        />
        {isProduct && (
          <span className='absolute left-3 top-3 bg-brand px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-ink'>
            {t.ourProduct}
          </span>
        )}
      </div>
      <div className='flex flex-col gap-1'>
        <h3 className='font-display text-2xl font-bold group-hover:text-brand-strong'>
          {project.title}
        </h3>
        <p className='font-mono text-xs uppercase tracking-[0.15em] text-muted-ink'>
          {[project.category, project.year].filter(Boolean).join(' · ')}
        </p>
      </div>
    </Link>
  )
}
