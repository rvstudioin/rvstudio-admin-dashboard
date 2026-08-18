import type { Testimonial, TestimonialStatus } from '../entities/Testimonial'

type ImportedTestimonial = {
  id?: string
  name?: string
  role?: string
  quote?: string
  sourceLabel?: string
  sourceUrl?: string
  rating?: number | string
  featured?: boolean | string
  order?: number | string
  status?: string
}

export const testimonialCsvHeaders = ['id', 'name', 'role', 'quote', 'rating', 'featured', 'sourceLabel', 'sourceUrl', 'status']

const statuses: TestimonialStatus[] = ['draft', 'published', 'archived']

function toSlug(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

function toBoolean(value: boolean | string | undefined): boolean {
  return typeof value === 'boolean' ? value : String(value ?? '').toLowerCase() === 'true'
}

/** Validates a testimonials payload and maps it onto the domain schema with stable IDs. */
export function normalizeTestimonialsImport(input: unknown): Testimonial[] {
  const items = (input as { testimonials?: ImportedTestimonial[] })?.testimonials
  if (!Array.isArray(items)) throw new Error('Testimonials import must contain a testimonials array')
  const seen = new Set<string>()
  return items.map((item, index) => {
    const row = index + 1
    if (!item.name?.trim()) throw new Error(`Testimonial name is required at row ${row}`)
    if (!item.quote?.trim()) throw new Error(`Testimonial quote is required at row ${row}`)
    const rating = item.rating === undefined || item.rating === '' ? undefined : Number(item.rating)
    if (rating !== undefined && (Number.isNaN(rating) || rating < 1 || rating > 5)) throw new Error(`Testimonial rating must be between 1 and 5 at row ${row}`)
    const id = item.id?.trim() || `testimonial-${toSlug(item.name)}`
    if (seen.has(id)) throw new Error(`Duplicate testimonial id: ${id}`)
    seen.add(id)
    return {
      id,
      name: item.name.trim(),
      role: item.role?.trim() || '',
      quote: item.quote.trim(),
      sourceLabel: item.sourceLabel?.trim() || undefined,
      sourceUrl: item.sourceUrl?.trim() || undefined,
      rating,
      featured: toBoolean(item.featured),
      order: Number(item.order) || row,
      status: statuses.find((candidate) => candidate === item.status) ?? 'draft',
      updatedAt: new Date().toISOString(),
    }
  })
}

/** Serialises testimonials into the exchange payload shape. */
export function toTestimonialsPayload(items: Testimonial[]): Record<string, unknown> {
  return { testimonials: items.map((item) => ({ id: item.id, name: item.name, role: item.role, quote: item.quote, rating: item.rating, featured: item.featured, sourceLabel: item.sourceLabel, sourceUrl: item.sourceUrl, order: item.order, status: item.status })) }
}

/** Converts CSV rows into the testimonials exchange payload shape for review as JSON. */
export function testimonialsCsvToJson(rows: Array<Record<string, string>>): Record<string, unknown> {
  return { testimonials: rows.map((row) => ({ id: row.id || undefined, name: row.name, role: row.role, quote: row.quote, rating: row.rating, featured: row.featured, sourceLabel: row.sourceLabel, sourceUrl: row.sourceUrl, status: row.status })) }
}
