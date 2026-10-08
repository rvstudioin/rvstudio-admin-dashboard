import { describe, expect, it } from 'vitest'
import { MockMediaAssetRepository } from '../../data/repositories/MockMediaAssetRepository'
import { createExternalMediaAsset } from './CreateExternalMediaAsset'

describe('createExternalMediaAsset', () => {
  it('creates a persisted image asset from an external URL with metadata', async () => {
    const repository = new MockMediaAssetRepository()

    const asset = await createExternalMediaAsset(repository, {
      type: 'image',
      url: 'https://images.example.com/gallery/hero.jpg',
      title: 'Hero frame',
      altText: 'Couple walking by the lake',
      description: 'Hero cover for the gallery page',
      tags: ['gallery', 'cover'],
      folder: 'links',
      status: 'published',
    })

    expect(asset.type).toBe('image')
    expect(asset.secureUrl).toBe('https://images.example.com/gallery/hero.jpg')
    expect(asset.filename).toContain('hero.jpg')
    expect(asset.status).toBe('published')
    expect(asset.tags).toEqual(['gallery', 'cover'])
  })

  it('creates a video asset from a remote URL and preserves the source URL', async () => {
    const repository = new MockMediaAssetRepository()

    const asset = await createExternalMediaAsset(repository, {
      type: 'video',
      url: 'https://cdn.example.com/film.mp4',
      title: 'Wedding film',
      altText: 'Wedding film preview',
      folder: 'reels',
    })

    expect(asset.type).toBe('video')
    expect(asset.secureUrl).toBe('https://cdn.example.com/film.mp4')
    expect(asset.thumbnailUrl).toBe('https://cdn.example.com/film.mp4')
    expect(asset.filename).toContain('film.mp4')
  })
})
