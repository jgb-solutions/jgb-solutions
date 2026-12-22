import { describe, expect, it } from 'bun:test'
import { contentSecurityPolicy, inlineScripts } from './csp'

describe('contentSecurityPolicy', () => {
  const policy = contentSecurityPolicy({ scripts: ['sha256-abc='], analytics: false })

  it('locks down framing, base, plugins and forms', () => {
    for (const directive of [
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "object-src 'none'",
      "form-action 'none'",
    ])
      expect(policy.split('; ')).toContain(directive)
  })

  it('runs only our own files and the listed inline scripts', () => {
    expect(policy.split('; ')).toContain("script-src 'self' 'sha256-abc='")
    expect(policy).not.toContain('unsafe-eval')
  })

  it('allows our own file storage for images, and analytics only when it is on', () => {
    expect(policy.match(/https:[^\s;]+/g)).toEqual(['https://public.jgb.solutions'])
    expect(contentSecurityPolicy({ scripts: [], analytics: true })).toContain(
      "script-src 'self' https://static.cloudflareinsights.com;"
    )
  })
})

describe('inlineScripts', () => {
  it('lists inline scripts, not files or structured data', () => {
    const html =
      '<script type="module" async="" src="/a.js"></script><script class="x">one</script>' +
      '<script type="application/ld+json">{}</script><script>two</script>'
    expect(inlineScripts(html)).toEqual(['one', 'two'])
  })
})
