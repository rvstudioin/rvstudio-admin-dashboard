import { describe, expect, it } from 'vitest'
import { sanitizeHtml } from './contentSanitizer'

describe('sanitizeHtml', () => {
  it('removes executable markup and preserves readable content', () => {
    const sanitized = sanitizeHtml('<p><strong>Safe</strong></p><script>alert(1)</script><a href="javascript:alert(1)">bad</a><a href="https://example.com">good</a>')

    expect(sanitized).toContain('Safe')
    expect(sanitized).not.toContain('<script')
    expect(sanitized).not.toContain('javascript:')
  })
})
