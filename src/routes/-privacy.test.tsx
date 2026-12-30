import { describe, expect, it } from 'bun:test'
import { screen, within } from '@testing-library/react'
import { renderWithRouter } from '@/test/router-utils'

describe('Privacy page', () => {
  it('explains what the site collects and how to reach us', async () => {
    renderWithRouter({ initialEntries: ['/privacy'] })

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Privacy Policy' })
    ).toBeInTheDocument()
    expect(screen.getByText(/no cookies, analytics, trackers or ads/i)).toBeInTheDocument()
    for (const title of [
      'What we collect, and why',
      'Who receives data',
      'Your choices and rights',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name: title })).toBeInTheDocument()
    }
    const contact = within(screen.getByRole('main'))
      .getByRole('heading', { level: 2, name: 'Contact' })
      .closest('section') as HTMLElement
    expect(
      within(contact).getByRole('link', { name: 'services@jgb.solutions' })
    ).toBeInTheDocument()
  })

  it('is linked from the footer', async () => {
    renderWithRouter({ initialEntries: ['/'] })

    const footer = await screen.findByRole('contentinfo')
    expect(within(footer).getByRole('link', { name: 'Privacy' })).toHaveAttribute(
      'href',
      '/privacy'
    )
  })
})
