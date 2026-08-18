import { describe, expect, it } from 'vitest'
import { MockCarouselRepository } from '../../data/repositories/MockCarouselRepository'
import { initialCarousels } from '../../../../infrastructure/mock/data/carousel'

describe('MockCarouselRepository', () => {
  it('enforces a maximum of ten active carousels', async () => {
    const repository = new MockCarouselRepository(Array.from({ length: 10 }, (_, index) => ({ ...initialCarousels[0], id: `carousel-${index}`, order: index + 1 })))
    await expect(repository.create({ ...initialCarousels[0], name: 'Eleventh', slug: 'eleventh' })).rejects.toThrow('maximum of 10')
  })

  it('allows archived records beyond the active limit', async () => {
    const repository = new MockCarouselRepository(Array.from({ length: 10 }, (_, index) => ({ ...initialCarousels[0], id: `carousel-${index}`, order: index + 1 })))
    await expect(repository.create({ ...initialCarousels[0], name: 'Archived', slug: 'archived', status: 'archived' })).resolves.toMatchObject({ status: 'archived' })
  })
})
