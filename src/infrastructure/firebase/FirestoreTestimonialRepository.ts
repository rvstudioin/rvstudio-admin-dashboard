import type { Testimonial, TestimonialDraft, TestimonialStatus } from '../../features/testimonials/domain/entities/Testimonial'
import type { TestimonialRepository } from '../../features/testimonials/domain/repositories/TestimonialRepository'
import { FirestoreContentStore } from './firestoreContentStore'

/** Persists testimonials in the shared Firestore content schema. */
export class FirestoreTestimonialRepository implements TestimonialRepository {
  private readonly content: FirestoreContentStore
  constructor(content: FirestoreContentStore) { this.content = content }
  async list(status?: TestimonialStatus): Promise<Testimonial[]> { return (await this.content.list<Testimonial>('testimonial', status)).sort((first, second) => first.order - second.order) }
  async create(draft: TestimonialDraft): Promise<Testimonial> { return this.content.create('testimonial', { ...draft, updatedAt: new Date().toISOString() }, draft.name, draft.status) as Promise<Testimonial> }
  async update(id: string, changes: Partial<TestimonialDraft>): Promise<Testimonial> { const current = await this.get(id); return this.content.update('testimonial', id, { ...current, ...changes, updatedAt: new Date().toISOString() }, String(changes.name ?? current.name), String(changes.status ?? current.status)) as Promise<Testimonial> }
  async publish(id: string): Promise<Testimonial> { return this.update(id, { status: 'published' }) }
  async archive(id: string): Promise<Testimonial> { return this.update(id, { status: 'archived' }) }
  async delete(id: string): Promise<void> { await this.content.remove('testimonial', id) }
  async reorder(ids: string[]): Promise<Testimonial[]> { return Promise.all(ids.map((id, index) => this.update(id, { order: index + 1 }))) }
  async importMany(items: Testimonial[]): Promise<Testimonial[]> { return Promise.all(items.map((item) => this.content.put('testimonial', item.id, item, item.name, item.status))) }
  private async get(id: string): Promise<Testimonial> { const item = await this.content.getById<Testimonial>('testimonial', id); if (!item) throw new Error('Testimonial not found'); return item }
}
