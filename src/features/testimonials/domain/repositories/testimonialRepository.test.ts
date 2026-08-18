import { describe, expect, it } from 'vitest'
import { MockTestimonialRepository } from '../../data/repositories/MockTestimonialRepository'
import { normalizeTestimonialsImport } from '../usecases/TestimonialDataExchange'
import { initialTestimonials } from '../../../../infrastructure/mock/data/testimonials'

describe('Testimonials', () => {
  it('creates, reorders, and deletes testimonials', async () => {
    const repository = new MockTestimonialRepository(initialTestimonials)
    const created = await repository.create({ name: 'Ravi Patel', role: 'Client', quote: 'Superb work.', featured: false, order: 3, status: 'draft' })

    const reordered = await repository.reorder([created.id, initialTestimonials[0].id, initialTestimonials[1].id])
    expect(reordered.map((item) => item.order)).toEqual([1, 2, 3])

    await repository.delete(created.id)
    await expect(repository.list()).resolves.toHaveLength(initialTestimonials.length)
  })

  it('validates imported testimonials', () => {
    expect(normalizeTestimonialsImport({ testimonials: [{ name: 'A', quote: 'B', rating: 5, status: 'published' }] })[0]).toMatchObject({ id: 'testimonial-a', rating: 5, status: 'published' })
    expect(() => normalizeTestimonialsImport({ testimonials: [{ name: 'A' }] })).toThrow('quote is required')
    expect(() => normalizeTestimonialsImport({ testimonials: [{ name: 'A', quote: 'B', rating: 9 }] })).toThrow('between 1 and 5')
  })
})
