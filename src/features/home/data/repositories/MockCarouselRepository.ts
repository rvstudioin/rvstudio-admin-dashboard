import type { Carousel, CarouselDraft, CarouselStatus } from '../../domain/entities/Carousel'
import type { CarouselRepository } from '../../domain/repositories/CarouselRepository'

/** Provides isolated Carousel CRUD with the ten-active-record business rule. */
export class MockCarouselRepository implements CarouselRepository {
  private items: Carousel[]
  constructor(initial: Carousel[]) { this.items = initial.map((item) => this.clone(item)) }
  async list(status?: CarouselStatus): Promise<Carousel[]> { return this.items.filter((item) => !status || item.status === status).sort((a, b) => a.order - b.order).map((item) => this.clone(item)) }
  async create(draft: CarouselDraft): Promise<Carousel> { if (draft.status !== 'archived' && this.items.filter((item) => item.status !== 'archived').length >= 10) throw new Error('A maximum of 10 active carousels is allowed'); if (this.items.some((item) => item.slug === draft.slug)) throw new Error('Carousel slug already exists'); const item = { ...draft, id: `carousel-${Date.now()}`, updatedAt: new Date().toISOString() }; this.items.push(item); return this.clone(item) }
  async update(id: string, changes: Partial<CarouselDraft>): Promise<Carousel> { const index = this.items.findIndex((item) => item.id === id); if (index < 0) throw new Error('Carousel not found'); if (changes.status && changes.status !== 'archived' && this.items.filter((item) => item.status !== 'archived' && item.id !== id).length >= 10) throw new Error('A maximum of 10 active carousels is allowed'); this.items[index] = { ...this.items[index], ...changes, updatedAt: new Date().toISOString() }; return this.clone(this.items[index]) }
  async publish(id: string): Promise<Carousel> { return this.update(id, { status: 'published' }) }
  async archive(id: string): Promise<Carousel> { return this.update(id, { status: 'archived' }) }
  async delete(id: string): Promise<void> { const index = this.items.findIndex((item) => item.id === id); if (index < 0) throw new Error('Carousel not found'); this.items.splice(index, 1) }
  async reorder(ids: string[]): Promise<Carousel[]> { for (const [order, id] of ids.entries()) await this.update(id, { order: order + 1 }); return this.list() }
  async importMany(items: Carousel[]): Promise<Carousel[]> { for (const item of items) { const index = this.items.findIndex((current) => current.id === item.id); if (index >= 0) this.items[index] = this.clone(item); else this.items.push(this.clone(item)) }; return items.map((item) => this.clone(item)) }
  private clone(item: Carousel): Carousel { return { ...item, source: { ...item.source }, seo: item.seo ? { ...item.seo } : undefined } }
}
