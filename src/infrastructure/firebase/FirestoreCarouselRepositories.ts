import type { Carousel, CarouselDraft, CarouselStatus } from '../../features/home/domain/entities/Carousel'
import type { RecentWorks, RecentWorksDraft, RecentWorksSectionConfig, RecentWorksStatus } from '../../features/home/domain/entities/RecentWorks'
import { defaultRecentWorksSection } from '../../features/home/domain/entities/RecentWorks'
import type { CarouselRepository } from '../../features/home/domain/repositories/CarouselRepository'
import type { RecentWorksRepository } from '../../features/home/domain/repositories/RecentWorksRepository'
import { FirestoreContentStore } from './firestoreContentStore'

/** Persists Carousel records in the shared Firestore content schema. */
export class FirestoreCarouselRepository implements CarouselRepository {
  private readonly content: FirestoreContentStore
  constructor(content: FirestoreContentStore) { this.content = content }
  async list(status?: CarouselStatus): Promise<Carousel[]> { return this.content.list<Carousel>('Carousel', status) }
  async create(draft: CarouselDraft): Promise<Carousel> { return this.content.create('Carousel', { ...draft, updatedAt: new Date().toISOString() }, draft.title, draft.status) as Promise<Carousel> }
  async update(id: string, changes: Partial<CarouselDraft>): Promise<Carousel> { const current = await this.get(id); return this.content.update('Carousel', id, { ...current, ...changes, updatedAt: new Date().toISOString() }, String(changes.title ?? current.title), String(changes.status ?? current.status)) as Promise<Carousel> }
  async publish(id: string): Promise<Carousel> { return this.update(id, { status: 'published' }) }
  async archive(id: string): Promise<Carousel> { return this.update(id, { status: 'archived' }) }
  async delete(id: string): Promise<void> { await this.content.remove('Carousel', id) }
  async reorder(ids: string[]): Promise<Carousel[]> { return Promise.all(ids.map((id, index) => this.update(id, { order: index + 1 }))) }
  async importMany(items: Carousel[]): Promise<Carousel[]> { return Promise.all(items.map((item) => this.content.put('Carousel', item.id, item, item.title, item.status))) }
  private async get(id: string): Promise<Carousel> { const item = await this.content.getById<Carousel>('Carousel', id); if (!item) throw new Error('Carousel not found'); return item }
}

/** Persists Recent Works compositions in the shared Firestore content schema. */
export class FirestoreRecentWorksRepository implements RecentWorksRepository {
  private readonly content: FirestoreContentStore
  constructor(content: FirestoreContentStore) { this.content = content }
  async list(status?: RecentWorksStatus): Promise<RecentWorks[]> { return this.content.list<RecentWorks>('RecentWorks', status) }
  async create(draft: RecentWorksDraft): Promise<RecentWorks> { return this.content.create('RecentWorks', { ...draft, updatedAt: new Date().toISOString() }, draft.title, draft.status) as Promise<RecentWorks> }
  async update(id: string, changes: Partial<RecentWorksDraft>): Promise<RecentWorks> { const current = await this.get(id); return this.content.update('RecentWorks', id, { ...current, ...changes, updatedAt: new Date().toISOString() }, String(changes.title ?? current.title), String(changes.status ?? current.status)) as Promise<RecentWorks> }
  async publish(id: string): Promise<RecentWorks> { return this.update(id, { status: 'published' }) }
  async archive(id: string): Promise<RecentWorks> { return this.update(id, { status: 'archived' }) }
  async delete(id: string): Promise<void> { await this.content.remove('RecentWorks', id) }
  async importMany(records: RecentWorks[]): Promise<RecentWorks[]> { return Promise.all(records.map((record) => this.content.put('RecentWorks', record.id, record, record.title, record.status))) }
  async getSectionConfig(): Promise<RecentWorksSectionConfig> { const config = await this.content.getById<RecentWorksSectionConfig>('RecentWorksSection', 'recent-works-section'); return config ?? { ...defaultRecentWorksSection } }
  async saveSectionConfig(config: RecentWorksSectionConfig): Promise<RecentWorksSectionConfig> { return this.content.put('RecentWorksSection', 'recent-works-section', config, config.titleEm) }
  private async get(id: string): Promise<RecentWorks> { const item = await this.content.getById<RecentWorks>('RecentWorks', id); if (!item) throw new Error('Recent Works record not found'); return item }
}
