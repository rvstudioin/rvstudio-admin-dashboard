import type { MediaAsset } from '../../features/media/domain/entities/MediaAsset'
import type { MediaAssetDraft, MediaAssetListQuery, MediaAssetRepository, MediaUsage } from '../../features/media/domain/repositories/MediaAssetRepository'
import { AppError } from '../../core/errors/AppError'
import { FirestoreDocumentStore } from './firestoreDocumentStore'

type ContentRecord = {
  id: string
  contentType: string
  name: string
  payload?: {
    coverMediaId?: string
    galleryMediaIds?: string[]
    featuredMediaId?: string
    thumbnailMediaId?: string
    portraitMediaId?: string
    [key: string]: unknown
  }
}

/** Persists Cloudinary media metadata in Firestore while retaining the media feature contract. */
export class FirestoreMediaAssetRepository implements MediaAssetRepository {
  private readonly activePath = 'media'
  private readonly legacyPath = 'mediaAssets'
  private readonly contentPath = 'contentRecords'
  private readonly store: FirestoreDocumentStore

  constructor(store: FirestoreDocumentStore) {
    this.store = store
  }

  async list(query: MediaAssetListQuery = {}) {
    const records = (await this.listAll()).map((asset) => this.clone(asset))
    const filtered = records.filter((asset) => !query.search || [asset.title, asset.filename].some((value) => value.toLowerCase().includes(query.search!.trim().toLowerCase())))
      .filter((asset) => !query.type || asset.type === query.type)
      .filter((asset) => !query.status || query.status === 'all' || asset.status === query.status)
      .filter((asset) => !query.tag || asset.tags.includes(query.tag))
    const sorted = filtered.sort((first, second) => String(first[query.sortBy ?? 'updatedAt']).localeCompare(String(second[query.sortBy ?? 'updatedAt'])) * (query.sortDirection === 'asc' ? 1 : -1))
    const page = Math.max(1, query.page ?? 1)
    const pageSize = Math.max(1, query.pageSize ?? 20)
    return { items: sorted.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: sorted.length, totalPages: Math.ceil(sorted.length / pageSize) }
  }

  async getById(id: string) { const asset = (await this.listAll()).find((item) => item.id === id); return asset ? this.clone(asset) : null }
  async getUsages(id: string): Promise<MediaUsage[]> {
    const records = await this.store.list<ContentRecord>(this.contentPath)
    const usages = records.flatMap((record) => this.referencesFor(record, id))
    return usages.filter((usage, index, array) => array.findIndex((candidate) => candidate.entityType === usage.entityType && candidate.entityId === usage.entityId) === index)
  }
  async create(draft: MediaAssetDraft) {
    const normalized = this.normalizeDraft(draft)
    const now = new Date().toISOString(); const id = await this.store.create(this.activePath, { ...normalized, createdAt: now, updatedAt: now }); return { ...normalized, id, createdAt: now, updatedAt: now }
  }
  async update(id: string, changes: Partial<MediaAssetDraft>) { const current = await this.getById(id); if (!current) throw new AppError('not_found', 'Media asset not found'); const updated = this.normalizeAsset({ ...current, ...changes, updatedAt: new Date().toISOString() }); await this.store.set(this.activePath, id, updated); return this.clone(updated) }
  async delete(id: string) { const current = await this.getById(id); if (!current) throw new AppError('not_found', 'Media asset not found'); await this.store.remove(this.activePath, id); if (await this.getById(id) === null) return; await this.store.remove(this.legacyPath, id) }
  async archive(id: string) { return this.update(id, { status: 'archived' }) }
  async publish(id: string) { return this.update(id, { status: 'published' }) }

  private async listAll(): Promise<MediaAsset[]> {
    const [active, legacy] = await Promise.all([
      this.store.list<MediaAsset>(this.activePath).catch(() => []),
      this.store.list<MediaAsset>(this.legacyPath).catch(() => []),
    ])
    const merged = [...active, ...legacy]
    const seen = new Set<string>()
    return merged.filter((asset) => {
      if (seen.has(asset.id)) return false
      seen.add(asset.id)
      return true
    }).map((asset) => this.normalizeAsset(asset))
  }

  private normalizeAsset(asset: MediaAsset): MediaAsset {
    const title = asset.title?.trim() || asset.filename?.trim() || 'Untitled media'
    const filenameBase = asset.filename?.trim().replace(/\.[^/.]+$/, '') ?? title
    const slug = (asset.slug ?? filenameBase ?? title).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'media-item'
    const tags = Array.isArray(asset.tags) ? asset.tags.map((tag) => tag.trim()).filter(Boolean) : []
    return {
      ...asset,
      title,
      slug,
      altText: asset.altText?.trim() || title,
      description: asset.description ?? '',
      tags,
      publicId: asset.publicId ?? slug,
      resourceType: asset.resourceType ?? asset.type,
      folder: asset.folder ?? 'general',
      featured: Boolean(asset.featured),
      sortOrder: typeof asset.sortOrder === 'number' ? asset.sortOrder : 0,
      status: asset.status ?? 'draft',
    }
  }

  private normalizeDraft(draft: MediaAssetDraft): MediaAssetDraft {
    const sanitized = this.normalizeAsset({
      id: 'new-media',
      type: draft.type,
      filename: draft.filename ?? 'untitled-file',
      title: draft.title ?? draft.filename ?? 'Untitled media',
      slug: draft.slug,
      altText: draft.altText ?? draft.title ?? draft.filename ?? 'Untitled media',
      description: draft.description,
      tags: draft.tags ?? [],
      secureUrl: draft.secureUrl,
      thumbnailUrl: draft.thumbnailUrl,
      publicId: draft.publicId,
      resourceType: draft.resourceType ?? draft.type,
      format: draft.format ?? 'unknown',
      fileSize: draft.fileSize ?? 0,
      folder: draft.folder,
      status: draft.status ?? 'draft',
      featured: draft.featured,
      sortOrder: draft.sortOrder,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    return {
      ...draft,
      ...sanitized,
      slug: sanitized.slug,
      publicId: sanitized.publicId,
      resourceType: sanitized.resourceType,
      folder: sanitized.folder,
      featured: sanitized.featured,
      sortOrder: sanitized.sortOrder,
      tags: sanitized.tags,
      description: sanitized.description,
      status: sanitized.status,
    }
  }

  private clone(asset: MediaAsset): MediaAsset { return { ...asset, tags: [...asset.tags] } }

  private referencesFor(record: ContentRecord, mediaId: string): MediaUsage[] {
    const payload = record.payload ?? {}
    const normalizedType = this.normalizeSectionName(record.contentType)
    const directFieldMap: Record<string, string> = {
      Portfolio: 'coverMediaId',
      Blog: 'featuredMediaId',
      Service: 'featuredMediaId',
      Video: 'thumbnailMediaId',
      People: 'portraitMediaId',
      Person: 'portraitMediaId',
      Testimonial: 'portraitMediaId',
      portfolio: 'coverMediaId',
      blog: 'featuredMediaId',
      service: 'featuredMediaId',
      video: 'thumbnailMediaId',
      people: 'portraitMediaId',
      person: 'portraitMediaId',
      testimonial: 'portraitMediaId',
    }

    const directField = directFieldMap[normalizedType] ?? directFieldMap[record.contentType]
    const directMatches = directField && (payload[directField] as string | undefined) === mediaId
      ? [{ entityType: normalizedType, entityId: record.id, label: record.name }]
      : []

    const galleryList = Array.isArray(payload.galleryMediaIds) ? payload.galleryMediaIds : []
    const galleryMatches = galleryList.includes(mediaId)
      ? [{ entityType: normalizedType, entityId: record.id, label: record.name }]
      : []

    return [...directMatches, ...galleryMatches]
  }

  private normalizeSectionName(value: string): string {
    const normalized = value?.trim() ?? ''
    if (!normalized) return normalized
    const aliases: Record<string, string> = {
      portfolio: 'Portfolio',
      blog: 'Blog',
      service: 'Service',
      video: 'Video',
      person: 'People',
      people: 'People',
      testimonial: 'Testimonial',
      carousel: 'Carousel',
      'recent-works': 'RecentWorks',
      recentworks: 'RecentWorks',
      'recent-works-section': 'RecentWorksSection',
      about: 'About',
      seo: 'SeoSettings',
    }
    return aliases[normalized.toLowerCase()] ?? normalized
  }
}
