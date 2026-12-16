/**
 * The pages scripts/capture-screenshots.ts captures for each project: the first shot becomes
 * featured.jpg (the card image), the next six screenshot-1.jpg … screenshot-6.jpg (the gallery).
 * Six different pages or views per project; single-page sites use sections further down or
 * interactive states (AGENTS.md).
 */
export type Shot = {
  /** Path on the project's site, or a full URL. */
  path: string
  /** Scroll to this many pixels, or to the first element matching this selector. */
  scrollTo?: number | string
  /** Script run in the page before the shot, for an interactive state (open a menu, type…). */
  before?: string
  /** Selectors hidden with CSS: cookie banners, chat bubbles, install prompts. */
  hide?: Array<string>
  /** Milliseconds to wait before the shot (default 1200). */
  wait?: number
}

export type Project = {
  base: string
  locale?: string
  colorScheme?: 'light' | 'dark'
  shots: Array<Shot>
}

export const screenshotPages: Record<string, Project> = {}
