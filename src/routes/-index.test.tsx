import { describe, expect, it, mock } from 'bun:test'
import { screen, within } from '@testing-library/react'
import { contentModule } from '@/test/content'

mock.module('content-collections', () =>
  contentModule({
    allProjects: [
      {
        slug: 'jgb-tools',
        title: 'Tools',
        category: 'WEB TOOLS',
        description: 'Free tools.',
        image: '/tools.jpg',
        url: 'https://tools.jgb.solutions/',
        order: 10,
      },
      {
        slug: 'eneph',
        title: 'ENEPH',
        category: 'WEBSITE',
        description: 'A non-profit.',
        image: '/eneph.jpg',
        year: '2022',
        order: 50,
      },
      {
        slug: 'jgb-solutions',
        title: 'JGB Solutions',
        category: 'PORTFOLIO',
        description: 'This site.',
        image: '/site.jpg',
        order: 90,
      },
      {
        slug: 'hidden',
        title: 'Hidden Draft',
        category: 'WEBSITE',
        description: 'Not ready.',
        image: '/x.jpg',
        order: 1,
        draft: true,
      },
    ],
    allPosts: [
      {
        slug: 'talk-less',
        title: 'Talk Less, Listen More',
        category: 'Thoughts',
        readTime: '3 min read',
        excerpt: 'Hi, the name is Jean.',
        date: '2022-09-02',
      },
    ],
  })
)

// Imported after the mocks above, so they read the mocked modules
const { renderWithRouter } = await import('@/test/router-utils')

describe('Home Route', () => {
  it('speaks as the business and offers a way to start a project', async () => {
    renderWithRouter({ initialEntries: ['/'] })

    expect(
      await screen.findByRole('heading', { level: 1, name: /websites, apps and social media/i })
    ).toBeInTheDocument()
    expect(screen.queryByText(/jean/i)).not.toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /start a project/i }).length).toBeGreaterThan(0)
  })

  it('shows only the services we offer', async () => {
    renderWithRouter({ initialEntries: ['/'] })

    const services = await screen.findByRole('heading', { name: 'Four services, one team' })
    const section = services.closest('section') as HTMLElement
    expect(within(section).getByText('Mobile Apps')).toBeInTheDocument()
    expect(screen.queryByText(/graphic design/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/photography/i)).not.toBeInTheDocument()
  })

  it('separates our products from client work', async () => {
    renderWithRouter({ initialEntries: ['/'] })

    const products = (
      await screen.findByRole('heading', { name: 'Apps and media we build and run' })
    ).closest('section') as HTMLElement
    expect(within(products).getByRole('link', { name: 'Tools' })).toBeInTheDocument()
    expect(within(products).queryByText('ENEPH')).not.toBeInTheDocument()

    const work = screen
      .getByRole('heading', { name: 'Recent projects' })
      .closest('section') as HTMLElement
    expect(within(work).getByText('ENEPH')).toBeInTheDocument()
    expect(within(work).queryByText('Tools')).not.toBeInTheDocument()
    expect(within(work).queryByText('JGB Solutions')).not.toBeInTheDocument()
    expect(screen.queryByText('Hidden Draft')).not.toBeInTheDocument()
  })

  it('shows our Google Play apps with badges, the trademark line and the developer link', async () => {
    renderWithRouter({ initialEntries: ['/'] })

    const apps = (
      await screen.findByRole('heading', { name: 'Our apps are on Google Play' })
    ).closest('section') as HTMLElement
    for (const name of ['Top Facts', 'Musivo', 'Tools', 'OnAir', 'Cinetta']) {
      expect(
        within(apps).getByRole('link', { name: `Get the ${name} app on Google Play` })
      ).toHaveAttribute(
        'href',
        expect.stringContaining('https://play.google.com/store/apps/details?id=')
      )
    }
    expect(
      within(apps).getByRole('link', { name: /see all our apps on google play/i })
    ).toHaveAttribute('href', 'https://play.google.com/store/apps/developer?id=JGB+Solutions')
    expect(
      within(apps).getByText('Google Play and the Google Play logo are trademarks of Google LLC.')
    ).toBeInTheDocument()
  })

  it('uses the French Google Play badge on the French home page', async () => {
    renderWithRouter({ initialEntries: ['/fr'] })

    const apps = (
      await screen.findByRole('heading', { name: 'Nos applications sont sur Google Play' })
    ).closest('section') as HTMLElement
    expect(
      within(apps).getByRole('link', { name: 'Téléchargez l’application Musivo sur Google Play' })
    ).toBeInTheDocument()
    const badges = apps.querySelectorAll('img[src="/assets/images/badges/google-play-fr.png"]')
    expect(badges.length).toBeGreaterThanOrEqual(5)
  })

  it('leaves the blog and the client list off', async () => {
    renderWithRouter({ initialEntries: ['/'] })

    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByText('Talk Less, Listen More')).not.toBeInTheDocument()
    expect(screen.queryByText(/clients we've worked with/i)).not.toBeInTheDocument()
  })

  it('offers email and WhatsApp to start a project', async () => {
    renderWithRouter({ initialEntries: ['/'] })

    const cta = (await screen.findByRole('heading', { name: 'Have a project in mind?' })).closest(
      'section'
    ) as HTMLElement
    expect(within(cta).getByRole('link', { name: 'Email us' })).toHaveAttribute(
      'href',
      expect.stringContaining('mailto:services@jgb.solutions')
    )
    expect(within(cta).getByRole('link', { name: 'WhatsApp us' })).toHaveAttribute(
      'href',
      'https://wa.me/14383895465'
    )
    expect(within(cta).getByText('services@jgb.solutions')).toBeInTheDocument()
    expect(within(cta).getByRole('button', { name: 'Copy' })).toBeInTheDocument()
  })
})
