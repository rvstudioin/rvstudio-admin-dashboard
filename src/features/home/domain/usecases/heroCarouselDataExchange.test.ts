import { describe, expect, it } from 'vitest'
import { normalizeCarouselImport } from './HeroCarouselDataExchange'

const payload = {
  carousels: [
    { id: '1', name: 'Weddings', slug: 'weddings', title: 'Capturing Moments', subtitle: 'Wedding Photography', keyword: 'wedding photography', description: 'Professional wedding photography.', source: { type: 'media', publicId: 'Prewedding/hetal-jasmin' }, overlayAlignment: 'center', ctaLabel: 'View Portfolio', ctaUrl: '/portfolio/wedding', order: 1, enabled: true, status: 'published', seo: { title: 'Wedding Photography | RV Studio', canonical: '/portfolio/wedding' }, updatedAt: '2026-08-15T00:00:00.000Z' },
  ],
}

describe('normalizeCarouselImport', () => {
  it('maps Cloudinary public IDs to stable external carousel records', () => {
    const [item] = normalizeCarouselImport(payload, 'demo')
    expect(item).toMatchObject({ id: 'carousel-weddings', slug: 'weddings', overlayAlignment: 'center', status: 'published', order: 1, source: { type: 'external', url: 'https://res.cloudinary.com/demo/image/upload/Prewedding/hetal-jasmin' } })
  })

  it('rejects records without a usable source', () => {
    expect(() => normalizeCarouselImport({ carousels: [{ title: 'No source' }] }, 'demo')).toThrow('source requires')
  })

  it('falls back to the hero slide format', () => {
    const [item] = normalizeCarouselImport({ heroSlides: [{ id: 1, publicId: 'Nature/one', title: 'Finding the Wild', eyebrow: 'Nature' }] }, 'demo')
    expect(item).toMatchObject({ id: 'hero-1', name: 'Nature' })
  })
})
