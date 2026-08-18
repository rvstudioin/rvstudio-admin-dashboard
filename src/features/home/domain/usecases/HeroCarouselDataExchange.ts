import type { Carousel, CarouselAlignment, CarouselDraft, CarouselSource, CarouselStatus } from '../entities/Carousel'

type HeroSlide = { id?: number; publicId?: string; title?: string; sub?: string; eyebrow?: string }

type ImportedSource = { type?: string; publicId?: string; mediaId?: string; url?: string }

type ImportedCarousel = {
  name?: string
  slug?: string
  title?: string
  subtitle?: string
  keyword?: string
  description?: string
  source?: ImportedSource
  overlayAlignment?: string
  ctaLabel?: string
  ctaUrl?: string
  order?: number
  enabled?: boolean
  status?: string
  seo?: { title?: string; description?: string; canonical?: string }
  updatedAt?: string
}

const alignments: CarouselAlignment[] = ['top-left', 'top-center', 'top-right', 'center-left', 'center', 'center-right', 'bottom-left', 'bottom-center', 'bottom-right']
const statuses: CarouselStatus[] = ['draft', 'published', 'archived']

function cloudinaryUrl(publicId: string, cloudName: string): string {
  return `https://res.cloudinary.com/${cloudName}/image/upload/${publicId.trim()}`
}

function toSlug(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

/** Converts the supplied hero JSON slides into individual Carousel records using Cloudinary delivery URLs. */
export function normalizeHeroSlides(input: unknown, cloudName: string): Array<Carousel & { id: string }> {
  const slides = (input as { heroSlides?: HeroSlide[] })?.heroSlides
  if (!Array.isArray(slides)) throw new Error('Hero import must contain a heroSlides array')
  return slides.map((slide, index) => {
    if (!slide.publicId?.trim() || !slide.title?.trim()) throw new Error(`Hero slide publicId and title are required at row ${index + 1}`)
    const id = `hero-${slide.id ?? index + 1}`
    const draft: CarouselDraft = { name: slide.eyebrow?.trim() || slide.title.trim(), slug: id, title: slide.title.trim(), subtitle: slide.sub?.trim(), keyword: slide.eyebrow?.trim(), description: slide.sub?.trim(), source: { type: 'external', url: cloudinaryUrl(slide.publicId, cloudName) }, overlayAlignment: 'bottom-left', ctaLabel: undefined, ctaUrl: undefined, order: index + 1, enabled: true, status: 'draft', seo: { title: slide.title.trim() } }
    return { ...draft, id, updatedAt: new Date().toISOString() }
  })
}

/** Resolves an imported source, turning Cloudinary public IDs into delivery URLs. */
function normalizeSource(source: ImportedSource | undefined, cloudName: string, row: number): CarouselSource {
  if (source?.mediaId?.trim()) return { type: 'media', mediaId: source.mediaId.trim() }
  if (source?.publicId?.trim()) return { type: 'external', url: cloudinaryUrl(source.publicId, cloudName) }
  if (source?.url?.trim()) return { type: 'external', url: source.url.trim() }
  throw new Error(`Carousel source requires publicId, mediaId, or url at row ${row}`)
}

/** Converts a carousel JSON payload into stable Carousel records ready for repository import. */
export function normalizeCarouselImport(input: unknown, cloudName: string): Array<Carousel & { id: string }> {
  const items = (input as { carousels?: ImportedCarousel[] })?.carousels
  if (!Array.isArray(items)) return normalizeHeroSlides(input, cloudName)
  return items.map((item, index) => {
    const row = index + 1
    if (!item.title?.trim()) throw new Error(`Carousel title is required at row ${row}`)
    const slug = toSlug(item.slug || item.name || item.title)
    if (!slug) throw new Error(`Carousel slug could not be derived at row ${row}`)
    const draft: CarouselDraft = {
      name: item.name?.trim() || item.title.trim(),
      slug,
      title: item.title.trim(),
      subtitle: item.subtitle?.trim() || undefined,
      keyword: item.keyword?.trim() || undefined,
      description: item.description?.trim() || undefined,
      source: normalizeSource(item.source, cloudName, row),
      overlayAlignment: alignments.find((value) => value === item.overlayAlignment) ?? 'center',
      ctaLabel: item.ctaLabel?.trim() || undefined,
      ctaUrl: item.ctaUrl?.trim() || undefined,
      order: typeof item.order === 'number' ? item.order : row,
      enabled: item.enabled ?? true,
      status: statuses.find((value) => value === item.status) ?? 'draft',
      seo: { title: item.seo?.title?.trim() || undefined, description: item.seo?.description?.trim() || undefined, canonical: item.seo?.canonical?.trim() || undefined },
    }
    return { ...draft, id: `carousel-${slug}`, updatedAt: item.updatedAt?.trim() || new Date().toISOString() }
  })
}

export const carouselCsvHeaders = ['name', 'slug', 'title', 'subtitle', 'keyword', 'description', 'publicId', 'overlayAlignment', 'ctaLabel', 'ctaUrl', 'order', 'enabled', 'status']

/** Serialises carousels into the exchange payload shape, preserving external URLs and media references. */
export function toCarouselPayload(items: Carousel[]): Record<string, unknown> {
  return {
    carousels: items.map((item) => ({
      id: item.id,
      name: item.name,
      slug: item.slug,
      title: item.title,
      subtitle: item.subtitle,
      keyword: item.keyword,
      description: item.description,
      source: item.source.type === 'media' ? { type: 'media', mediaId: item.source.mediaId } : { type: 'external', url: item.source.url },
      overlayAlignment: item.overlayAlignment,
      ctaLabel: item.ctaLabel,
      ctaUrl: item.ctaUrl,
      order: item.order,
      enabled: item.enabled,
      status: item.status,
      seo: item.seo,
    })),
  }
}

/** Converts CSV rows into the carousel exchange payload shape for review as JSON. */
export function carouselCsvToJson(rows: Array<Record<string, string>>): Record<string, unknown> {
  return {
    carousels: rows.map((row, index) => ({
      name: row.name,
      slug: row.slug,
      title: row.title,
      subtitle: row.subtitle,
      keyword: row.keyword,
      description: row.description,
      source: row.publicId ? { type: 'media', publicId: row.publicId } : { type: 'external', url: row.url },
      overlayAlignment: row.overlayAlignment,
      ctaLabel: row.ctaLabel,
      ctaUrl: row.ctaUrl,
      order: Number(row.order) || index + 1,
      enabled: row.enabled ? row.enabled.toLowerCase() !== 'false' : true,
      status: row.status,
    })),
  }
}
