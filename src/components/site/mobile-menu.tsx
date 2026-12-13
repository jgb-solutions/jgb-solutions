import { Link } from '@tanstack/react-router'
import { buttonStyles } from '@/components/site/section'
import { NAV_LINKS, StartProjectLink, headerCopy } from '@/components/site/site-header'
import { useCopy } from '@/lib/i18n'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'

const mobileLinkClass =
  'py-2 font-display text-lg font-semibold uppercase tracking-wider hover:text-brand data-[status=active]:text-brand'

/**
 * The phone and tablet menu. It's loaded the first time someone opens it (SiteHeader), so the
 * dialog code isn't part of every page.
 */
export function MobileMenu({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const close = () => onOpenChange(false)
  const t = useCopy(headerCopy)
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side='right' className='border-ink-line bg-ink text-paper' closeLabel={t.close}>
        <SheetHeader>
          <SheetTitle className='text-paper'>{t.menu}</SheetTitle>
        </SheetHeader>
        <nav aria-label={t.mobile} className='mt-8 flex flex-col gap-2 px-4'>
          <Link to='/' className={mobileLinkClass} onClick={close}>
            {t.home}
          </Link>
          {NAV_LINKS.map(link => (
            <Link key={link.to} to={link.to} className={mobileLinkClass} onClick={close}>
              {t[link.label]}
            </Link>
          ))}
          <StartProjectLink className={buttonStyles('brand', 'mt-6')} onClick={close} />
        </nav>
      </SheetContent>
    </Sheet>
  )
}
