import { describe, expect, it } from 'vitest'
import { normalizeVideoRecords, parseVideosCsv, videosToCsv } from './VideoDataExchange'

describe('VideoDataExchange', () => {
  const input = [{ id: 'youtube-id', title: 'Travel short', slug: 'travel-short', description: 'A short film.', categoryId: 'travel', source: { type: 'youtube', url: 'https://www.youtube.com/shorts/youtube-id' }, relatedPortfolioProjectIds: [], status: 'published', seo: { title: 'Travel short' }, updatedAt: '2026-06-01' }]

  it('normalizes the supplied YouTube source shape', () => {
    const [video] = normalizeVideoRecords(input)
    expect(video?.source).toEqual({ type: 'external', provider: 'youtube', url: 'https://www.youtube.com/shorts/youtube-id' })
  })

  it('round-trips the supported CSV representation', () => {
    const videos = normalizeVideoRecords(input)
    expect(parseVideosCsv(videosToCsv(videos))).toEqual(videos)
  })

  it('rejects duplicate IDs and invalid URLs', () => {
    expect(() => normalizeVideoRecords([...input, ...input])).toThrow('Duplicate video id')
    expect(() => normalizeVideoRecords([{ ...input[0], source: { type: 'youtube', url: 'not-a-url' } }])).toThrow('Invalid video URL')
  })
})
