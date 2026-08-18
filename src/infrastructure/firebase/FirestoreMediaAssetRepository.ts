import type { MediaAsset } from '../../features/media/domain/entities/MediaAsset'
import type { MediaAssetDraft, MediaAssetListQuery, MediaAssetRepository } from '../../features/media/domain/repositories/MediaAssetRepository'
import { AppError } from '../../core/errors/AppError'
import { FirestoreDocumentStore } from './firestoreDocumentStore'

/** Persists Cloudinary media metadata in Firestore while retaining the media feature contract. */
export class FirestoreMediaAssetRepository implements MediaAssetRepository {
  private readonly path = 'mediaAssets'
  private readonly store: FirestoreDocumentStore

  constructor(store: FirestoreDocumentStore) {
    this.store = store
  }

  async list(query: MediaAssetListQuery = {}) {
    const records = (await this.store.list<MediaAsset>(this.path)).map((asset) => this.clone(asset))
    const filtered = records.filter((asset) => !query.search || [asset.title, asset.filename].some((value) => value.toLowerCase().includes(query.search!.trim().toLowerCase())))
      .filter((asset) => !query.type || asset.type === query.type)
      .filter((asset) => !query.status || query.status === 'all' || asset.status === query.status)
      .filter((asset) => !query.tag || asset.tags.includes(query.tag))
    const sorted = filtered.sort((first, second) => String(first[query.sortBy ?? 'updatedAt']).localeCompare(String(second[query.sortBy ?? 'updatedAt'])) * (query.sortDirection === 'asc' ? 1 : -1))
    const page = Math.max(1, query.page ?? 1)
    const pageSize = Math.max(1, query.pageSize ?? 20)
    return { items: sorted.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: sorted.length, totalPages: Math.ceil(sorted.length / pageSize) }
  }

  async getById(id: string) { const asset = (await this.store.list<MediaAsset>(this.path)).find((item) => item.id === id); return asset ? this.clone(asset) : null }
  async getUsages(id: string): Promise<never[]> { void id; return [] }
  async create(draft: MediaAssetDraft) { const now = new Date().toISOString(); const id = await this.store.create(this.path, { ...draft, createdAt: now, updatedAt: now }); return { ...draft, id, createdAt: now, updatedAt: now } }
  async update(id: string, changes: Partial<MediaAssetDraft>) { const current = await this.getById(id); if (!current) throw new AppError('not_found', 'Media asset not found'); const updated = { ...current, ...changes, updatedAt: new Date().toISOString() }; await this.store.set(this.path, id, updated); return this.clone(updated) }
  async delete(id: string) { const current = await this.getById(id); if (!current) throw new AppError('not_found', 'Media asset not found'); await this.store.remove(this.path, id) }
  async archive(id: string) { return this.update(id, { status: 'archived' }) }
  async publish(id: string) { return this.update(id, { status: 'published' }) }

  private clone(asset: MediaAsset): MediaAsset { return { ...asset, tags: [...asset.tags] } }
}
