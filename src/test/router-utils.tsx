import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { render } from '@testing-library/react'
import { routeTree } from '../routeTree.gen'
import { localeRewrite } from '@/lib/i18n'

export function createTestRouter(initialEntries: Array<string> = ['/']) {
  return createRouter({
    routeTree,
    // /fr/… pages, as in the real router (src/router.tsx)
    rewrite: localeRewrite(),
    history: createMemoryHistory({
      initialEntries,
    }),
  })
}

export function renderWithRouter({ initialEntries = ['/'] } = {}) {
  const router = createTestRouter(initialEntries)

  return {
    router,
    ...render(<RouterProvider router={router} />),
  }
}
