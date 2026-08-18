import { describe, expect, it } from 'vitest'
import { normalizeAboutImport, toAboutPayload } from './AboutDataExchange'

const payload = {
  aboutSection: {
    eyebrow: 'About Us',
    headingLine1: 'We See the',
    headingEm: 'Beauty',
    headingLine2: 'in Every Moment',
    paragraphs: ['Photography is about light and emotion.', 'Based in Rajkot, Gujarat.'],
    stats: [{ value: '6+', label: 'Years of Work' }, { value: '7+', label: 'Sessions Shot' }],
    ctaLabel: 'Get in Touch',
    ctaLink: '/contact',
    imagePublicId: 'Portrait/gwciolewgyz820b6eirf',
    est: 'Est. 2018 · Rajkot',
  },
}

describe('normalizeAboutImport', () => {
  it('maps heading parts, paragraphs, stats, and the Cloudinary image', () => {
    const draft = normalizeAboutImport(payload, 'demo')
    expect(draft).toMatchObject({ title: 'We See the Beauty in Every Moment', ctaLabel: 'Get in Touch', est: 'Est. 2018 · Rajkot', imageUrl: 'https://res.cloudinary.com/demo/image/upload/Portrait/gwciolewgyz820b6eirf' })
    expect(draft.paragraphs).toHaveLength(2)
    expect(draft.highlights).toEqual([
      { id: 'highlight-years-of-work', label: 'Years of Work', value: '6+', order: 1 },
      { id: 'highlight-sessions-shot', label: 'Sessions Shot', value: '7+', order: 2 },
    ])
  })

  it('requires a heading and at least one paragraph', () => {
    expect(() => normalizeAboutImport({ aboutSection: { paragraphs: ['One'] } }, 'demo')).toThrow('title or heading parts')
    expect(() => normalizeAboutImport({ aboutSection: { headingEm: 'Beauty' } }, 'demo')).toThrow('at least one paragraph')
  })

  it('round-trips through the export payload', () => {
    const draft = normalizeAboutImport(payload, 'demo')
    const exported = toAboutPayload(draft) as { aboutSection: { stats: unknown[]; headingEm: string } }
    expect(exported.aboutSection.headingEm).toBe('Beauty')
    expect(exported.aboutSection.stats).toHaveLength(2)
  })
})
