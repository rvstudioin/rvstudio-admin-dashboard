import type { MediaAsset } from '../entities/MediaAsset'
import type { MediaAssetDraft, MediaAssetRepository } from '../repositories/MediaAssetRepository'

export type CreateExternalMediaAssetInput = {
  type: 'image' | 'video'
  url: string
  title?: string
  altText?: string
  description?: string
  tags?: string[]
  folder?: string
  status?: MediaAsset['status']
  featured?: boolean
  sortOrder?: number
}

function normalizeUrl(url: string): string {
  return url.trim()
}

function inferFilename(url: string, fallback: string): string {
  const match = /[^/?#]+(?:\.[^/?#]+)?$/.exec(url) ?? null
  return match ? match[0] : fallback
}

export async function createExternalMediaAsset(
  repository: MediaAssetRepository,
  input: CreateExternalMediaAssetInput,
): Promise<MediaAsset> {
  const url = normalizeUrl(input.url)
  if (!url) throw new Error('A media URL is required.')

  const filename = inferFilename(url, input.title ? `${input.title.replace(/\s+/g, '-').toLowerCase()}.jpg` : 'external-media')
  const title = input.title?.trim() || filename
  const draft: MediaAssetDraft = {
    type: input.type,
    filename,
    title,
    slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'external-media',
    altText: input.altText?.trim() || title,
    description: input.description ?? '',
    tags: input.tags ?? [],
    secureUrl: url,
    thumbnailUrl: url,
    publicId: url,
    resourceType: input.type,
    format: input.type === 'video' ? 'mp4' : filename.split('.').pop() || 'jpg',
    fileSize: 0,
    folder: input.folder ?? 'external-links',
    status: input.status ?? 'draft',
    featured: input.featured ?? false,
    sortOrder: input.sortOrder ?? 0,
  }

  return repository.create(draft)
}
