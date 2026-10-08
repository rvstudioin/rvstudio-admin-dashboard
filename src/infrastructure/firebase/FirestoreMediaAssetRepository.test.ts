import { describe, expect, it } from 'vitest'
import { FirestoreMediaAssetRepository } from './FirestoreMediaAssetRepository'

describe('FirestoreMediaAssetRepository', () => {
  it('finds media usage from content records that reference the asset', async () => {
    const repository = new FirestoreMediaAssetRepository({
      list: async (path: string) => path === 'contentRecords'
        ? [
            { id: 'portfolio-project-disha', contentType: 'portfolio', name: 'Disha & Dishant', payload: { coverMediaId: 'media-1', galleryMediaIds: ['media-2', 'media-1'] } },
            { id: 'service-weddings', contentType: 'service', name: 'Weddings', payload: { featuredMediaId: 'media-4', galleryMediaIds: ['media-5'] } },
            { id: 'blog-story', contentType: 'blog', name: 'A Quiet Day', payload: { featuredMediaId: 'media-1' } },
            { id: 'video-disha', contentType: 'video', name: 'Wedding film', payload: { thumbnailMediaId: 'media-9' } },
          ]
        : [],
    } as any)

    await expect(repository.getUsages('media-1')).resolves.toEqual([
      { entityType: 'Portfolio', entityId: 'portfolio-project-disha', label: 'Disha & Dishant' },
      { entityType: 'Blog', entityId: 'blog-story', label: 'A Quiet Day' },
    ])
  })

  it('accepts PascalCase Firestore section names while preserving legacy lowercase aliases', async () => {
    const repository = new FirestoreMediaAssetRepository({
      list: async (path: string) => path === 'contentRecords'
        ? [
            { id: 'blog-story', contentType: 'Blog', name: 'A Quiet Day', payload: { featuredMediaId: 'media-1' } },
            { id: 'video-disha', contentType: 'Video', name: 'Wedding film', payload: { thumbnailMediaId: 'media-9' } },
          ]
        : [],
    } as any)

    await expect(repository.getUsages('media-1')).resolves.toEqual([
      { entityType: 'Blog', entityId: 'blog-story', label: 'A Quiet Day' },
    ])
  })
})
