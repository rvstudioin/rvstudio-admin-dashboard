import type { Service, ServiceDraft } from '../entities/Service'

export type ServiceSectionConfig = {
  eyebrow: string
  titlePrefix: string
  titleEm: string
}

type ServicesImport = {
  services?: Array<{ id?: string; title?: string; description?: string }>
  servicesSection?: Partial<ServiceSectionConfig>
}

/** Validates the attached Services JSON and maps minimal records to the Service domain schema. */
export function normalizeServicesImport(input: unknown): { services: Array<Service & { id: string }>; section: ServiceSectionConfig } {
  const value = input as ServicesImport
  if (!value || !Array.isArray(value.services)) throw new Error('Services import must contain a services array')
  const ids = new Set<string>()
  const services = value.services.map((item, index) => {
    if (!item.id?.trim() || !item.title?.trim() || !item.description?.trim()) throw new Error(`Service id, title, and description are required at row ${index + 1}`)
    if (ids.has(item.id)) throw new Error(`Duplicate service id: ${item.id}`)
    ids.add(item.id)
    const draft: ServiceDraft = { title: item.title.trim(), slug: item.id.trim(), tagline: item.title.trim(), description: item.description.trim(), galleryMediaIds: [], features: [], order: index + 1, status: 'draft', seo: {} }
    return { ...draft, id: item.id.trim(), updatedAt: new Date().toISOString() }
  })
  return { services, section: { eyebrow: value.servicesSection?.eyebrow?.trim() || 'What We Offer', titlePrefix: value.servicesSection?.titlePrefix?.trim() || 'Our ', titleEm: value.servicesSection?.titleEm?.trim() || 'Services' } }
}

export const servicesCsvHeaders = ['id', 'title', 'description']

/** Serialises services and section copy into the exchange payload shape. */
export function toServicesPayload(services: Service[], section: ServiceSectionConfig): Record<string, unknown> {
  return { services: services.map((service) => ({ id: service.slug || service.id, title: service.title, description: service.description })), servicesSection: section }
}

/** Converts CSV rows into the services exchange payload shape for review as JSON. */
export function servicesCsvToJson(rows: Array<Record<string, string>>, section: ServiceSectionConfig): Record<string, unknown> {
  return { services: rows.map((row) => ({ id: row.id, title: row.title, description: row.description })), servicesSection: section }
}
