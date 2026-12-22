import { defineCollection, defineConfig } from '@content-collections/core'
import { compileMDX } from '@content-collections/mdx'
import { MDXContent } from '@content-collections/mdx/react'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { z } from 'zod'
import { frenchTypography } from './src/lib/i18n-typography'
import { overviewOf } from './src/lib/overview'

/**
 * Compiles a write-up to HTML at build time. Rendering MDX in the browser runs the compiled code
 * through `new Function`, which the Content-Security-Policy refuses (no 'unsafe-eval').
 */
async function compileToHtml(...args: Parameters<typeof compileMDX>) {
  const code = await compileMDX(...args)
  return renderToStaticMarkup(createElement(MDXContent, { code }))
}

const postSchema = {
  directory: 'content/posts',
  include: '*.mdx',
  schema: z.object({
    title: z.string(),
    excerpt: z.string(),
    date: z.string(),
    category: z.string(),
    image: z.string(),
    readTime: z.string(),
    author: z.string().optional(),
    summary: z.string().optional(),
    content: z.string(),
  }),
}

/**
 * Posts for lists (cards, the sitemap): no body. Their pages read `allPostPages`, which has the
 * write-up's HTML, only on the server, so the browser never downloads every post.
 */
const posts = defineCollection({
  name: 'posts',
  ...postSchema,
  transform: ({ content: _content, ...document }) => ({ ...document, slug: document._meta.path }),
})

const postPages = defineCollection({
  name: 'postPages',
  ...postSchema,
  transform: async (document, context) => {
    const html = await compileToHtml(context, document)
    return { ...document, slug: document._meta.path, html }
  },
})

const projectSchema = {
  directory: 'content/projects',
  include: '*.mdx',
  schema: z.object({
    title: z.string(),
    category: z.string(),
    description: z.string(),
    image: z.string(),
    order: z.number(),
    client: z.string().optional(),
    year: z.string().optional(),
    services: z.array(z.string()).optional(),
    url: z.string().optional(),
    gallery: z.array(z.string()).optional(),
    /**
     * Before and after pictures of the same page (client redesigns): desktop crops side by side on
     * wide screens, phone crops side by side on phones.
     */
    beforeAfter: z
      .array(
        z.object({
          label: z.string(),
          before: z.string(),
          after: z.string(),
          beforePhone: z.string(),
          afterPhone: z.string(),
        })
      )
      .optional(),
    summary: z.string().optional(),
    /** Hidden from the site and sitemap until the write-up is finished. */
    draft: z.boolean().optional(),
    /** Last time the write-up or its images changed (YYYY-MM-DD), for the sitemap's lastmod. */
    updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    content: z.string(),
  }),
}

/**
 * Projects for lists and cards (home, products, services, work, sitemap): the frontmatter plus the
 * overview paragraph, no body. Project pages read `allProjectPages`, which has the write-up's HTML,
 * only in their server function, so the browser never downloads every write-up.
 */
const projects = defineCollection({
  name: 'projects',
  ...projectSchema,
  transform: ({ content, ...document }) => ({
    ...document,
    slug: document._meta.path,
    overview: overviewOf({ content, description: document.description }),
  }),
})

const projectPages = defineCollection({
  name: 'projectPages',
  ...projectSchema,
  transform: async (document, context) => {
    const html = await compileToHtml(context, document)
    return { ...document, slug: document._meta.path, html }
  },
})

/**
 * French write-ups (content/projects/fr/<slug>.mdx, same slug as the English file). Their
 * frontmatter holds only what's translated; everything else (images, order, links, dates of the
 * project) comes from the English file (src/lib/projects.ts merges them). French spacing is applied
 * to the text when it's built, so the files can be typed with plain spaces.
 */
const frenchProjectSchema = {
  directory: 'content/projects/fr',
  include: '*.mdx',
  schema: z.object({
    category: z.string(),
    description: z.string(),
    summary: z.string().optional(),
    /** The English file's services and tools, translated (same order). */
    services: z.array(z.string()).optional(),
    /** The English file's before-and-after labels, translated (same order). */
    beforeAfterLabels: z.array(z.string()).optional(),
    /** Last time the French write-up changed (YYYY-MM-DD), for the sitemap's lastmod. */
    updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    content: z.string(),
  }),
}

const french = <
  T extends {
    category: string
    description: string
    summary?: string
    services?: Array<string>
    beforeAfterLabels?: Array<string>
  },
>(
  document: T
): T => ({
  ...document,
  category: frenchTypography(document.category),
  description: frenchTypography(document.description),
  ...(document.summary ? { summary: frenchTypography(document.summary) } : {}),
  ...(document.services ? { services: document.services.map(frenchTypography) } : {}),
  ...(document.beforeAfterLabels
    ? { beforeAfterLabels: document.beforeAfterLabels.map(frenchTypography) }
    : {}),
})

const frenchProjects = defineCollection({
  name: 'frenchProjects',
  ...frenchProjectSchema,
  transform: ({ content, ...document }) => ({
    ...french(document),
    slug: document._meta.path,
    overview: frenchTypography(overviewOf({ content, description: document.description })),
  }),
})

const frenchProjectPages = defineCollection({
  name: 'frenchProjectPages',
  ...frenchProjectSchema,
  transform: async (document, context) => {
    const html = await compileToHtml(context, {
      ...document,
      content: frenchTypography(document.content),
    })
    return { ...french(document), slug: document._meta.path, html }
  },
})

export default defineConfig({
  collections: [posts, postPages, projects, projectPages, frenchProjects, frenchProjectPages],
})
