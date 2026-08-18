import type { Carousel } from '../../../features/home/domain/entities/Carousel'
import type { RecentWorks } from '../../../features/home/domain/entities/RecentWorks'

const carouselSeeds = [
  { slug: 'weddings', name: 'Weddings', title: 'Capturing Moments', subtitle: 'Wedding Photography', keyword: 'wedding photography', description: 'Professional wedding photography capturing authentic and memorable moments.', publicId: 'Prewedding/hetal-jasmin', ctaUrl: '/portfolio/wedding', seo: { title: 'Wedding Photography | RV Studio', description: 'Explore wedding photography by RV Studio, capturing authentic and memorable wedding moments.', canonical: '/portfolio/wedding' } },
  { slug: 'portraits', name: 'Portraits', title: 'Revealing Character', subtitle: 'Portrait Sessions', keyword: 'portrait photography', description: 'Creative portrait photography focused on capturing personality and character.', publicId: 'Carousel/ycmoxz1fcrfgyih9hnd2', ctaUrl: '/portfolio/portrait', seo: { title: 'Portrait Photography | RV Studio', description: 'Discover portrait photography sessions by RV Studio.', canonical: '/portfolio/portrait' } },
  { slug: 'commercial', name: 'Commercial', title: 'Building Brands', subtitle: 'Commercial Photography', keyword: 'commercial photography', description: 'Professional commercial photography designed to showcase brands, products, and businesses.', publicId: 'Carousel/b2ct3p2aacccz0lhpyxc', ctaUrl: '/portfolio/commercial', seo: { title: 'Commercial Photography | RV Studio', description: 'Professional commercial photography for brands, products, and businesses by RV Studio.', canonical: '/portfolio/commercial' } },
  { slug: 'nature', name: 'Nature', title: 'Finding the Wild', subtitle: 'Nature & Landscape', keyword: 'nature landscape photography', description: 'Nature and landscape photography capturing the beauty of the natural world.', publicId: 'Nature/weqq4psbyaqrtpkocv7r', ctaUrl: '/portfolio/nature', seo: { title: 'Nature & Landscape Photography | RV Studio', description: 'Explore nature and landscape photography by RV Studio.', canonical: '/portfolio/nature' } },
]

/** Builds the seeded carousels with Cloudinary delivery URLs for the configured cloud. */
export function createInitialCarousels(cloudName: string): Carousel[] {
  return carouselSeeds.map((seed, index) => ({ id: `carousel-${seed.slug}`, name: seed.name, slug: seed.slug, title: seed.title, subtitle: seed.subtitle, keyword: seed.keyword, description: seed.description, source: { type: 'external', url: `https://res.cloudinary.com/${cloudName}/image/upload/${seed.publicId}` }, overlayAlignment: 'center', ctaLabel: 'View Portfolio', ctaUrl: seed.ctaUrl, order: index + 1, enabled: true, status: 'published', seo: seed.seo, updatedAt: '2026-08-15T00:00:00.000Z' }))
}

export const initialCarousels: Carousel[] = createInitialCarousels('demo')

const recentWorksSeeds = [
  { publicId: 'Preweddings/disha-dishant', label: 'Pre-Wedding', title: 'Disha & Dishant', style: 'photo-w' as const },
  { publicId: 'Portrait/m49tg9kkljfg28tnzcl5', label: 'Portrait', title: 'Studio Series', style: 'photo-p' as const },
  { publicId: 'Product/emfbz49x5hqvbajxuaob', label: 'Commercial', title: 'Brand Identity', style: 'photo-c' as const },
  { publicId: 'Place/z7jxe2ytcp9kso3oeo1x', label: 'Events', title: 'Corporate Gala', style: 'photo-e' as const },
  { publicId: 'Place/yr4p0rnvm6nmpkxd5ifw', label: 'Nature', title: 'Gujarat Landscapes', style: 'photo-n' as const },
]

/** Builds the seeded Recent Works composition with Cloudinary delivery URLs for the configured cloud. */
export function createInitialRecentWorks(cloudName: string): RecentWorks[] {
  return [{
    id: 'recent-works-main',
    title: 'Selected Stories',
    subtitle: 'Recent Works',
    description: 'Selected projects from the studio.',
    projectIds: ['project-disha'],
    items: recentWorksSeeds.map((seed, index) => ({ id: seed.publicId, label: seed.label, title: seed.title, style: seed.style, source: { type: 'external', url: `https://res.cloudinary.com/${cloudName}/image/upload/${seed.publicId}` }, order: index + 1 })),
    maxItems: 6,
    featuredOnly: false,
    status: 'published',
    updatedAt: '2026-08-15T00:00:00.000Z',
  }]
}

export const initialRecentWorks: RecentWorks[] = createInitialRecentWorks('demo')
