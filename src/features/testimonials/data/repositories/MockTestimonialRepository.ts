import type { Testimonial, TestimonialDraft, TestimonialStatus } from '../../domain/entities/Testimonial'
import type { TestimonialRepository } from '../../domain/repositories/TestimonialRepository'

/** Provides isolated testimonial CRUD, ordering, and imports for mock development. */
export class MockTestimonialRepository implements TestimonialRepository {
  private items: Testimonial[]
  constructor(initial: Testimonial[]) { this.items = initial.map((item) => ({ ...item })) }
  async list(status?: TestimonialStatus): Promise<Testimonial[]> { return this.items.filter((item) => !status || item.status === status).sort((first, second) => first.order - second.order).map((item) => ({ ...item })) }
  async create(draft: TestimonialDraft): Promise<Testimonial> { const item = { ...draft, id: `testimonial-${Date.now()}`, updatedAt: new Date().toISOString() }; this.items.push(item); return { ...item } }
  async update(id: string, changes: Partial<TestimonialDraft>): Promise<Testimonial> { const index = this.items.findIndex((item) => item.id === id); if (index < 0) throw new Error('Testimonial not found'); this.items[index] = { ...this.items[index], ...changes, updatedAt: new Date().toISOString() }; return { ...this.items[index] } }
  async publish(id: string): Promise<Testimonial> { return this.update(id, { status: 'published' }) }
  async archive(id: string): Promise<Testimonial> { return this.update(id, { status: 'archived' }) }
  async delete(id: string): Promise<void> { const index = this.items.findIndex((item) => item.id === id); if (index < 0) throw new Error('Testimonial not found'); this.items.splice(index, 1) }
  async reorder(ids: string[]): Promise<Testimonial[]> { return Promise.all(ids.map((id, index) => this.update(id, { order: index + 1 }))) }
  async importMany(items: Testimonial[]): Promise<Testimonial[]> { for (const item of items) { const index = this.items.findIndex((entry) => entry.id === item.id); if (index >= 0) this.items[index] = { ...item }; else this.items.push({ ...item }) } return items.map((item) => ({ ...item })) }
}
