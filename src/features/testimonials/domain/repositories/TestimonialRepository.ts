import type { Testimonial, TestimonialDraft, TestimonialStatus } from '../entities/Testimonial'

export interface TestimonialRepository {
  list(status?: TestimonialStatus): Promise<Testimonial[]>
  create(draft: TestimonialDraft): Promise<Testimonial>
  update(id: string, changes: Partial<TestimonialDraft>): Promise<Testimonial>
  publish(id: string): Promise<Testimonial>
  archive(id: string): Promise<Testimonial>
  delete(id: string): Promise<void>
  reorder(ids: string[]): Promise<Testimonial[]>
  importMany(items: Testimonial[]): Promise<Testimonial[]>
}
