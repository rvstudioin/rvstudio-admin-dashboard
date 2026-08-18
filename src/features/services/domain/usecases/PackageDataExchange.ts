import type { Package, PackagesSectionConfig, PackageStatus, PricingType } from '../entities/Package'
import { defaultPackagesSection } from '../entities/Package'
import type { Service } from '../entities/Service'

type ImportedPackage = {
  id?: string
  serviceId?: string
  name?: string
  slug?: string
  description?: string
  pricingType?: string
  price?: number | string
  currency?: string
  validity?: string
  terms?: string
  items?: string[] | string
  status?: string
}

type PackagesImport = {
  packages?: ImportedPackage[]
  packagesSection?: Partial<PackagesSectionConfig>
}

export const packagesCsvHeaders = ['id', 'serviceId', 'name', 'slug', 'description', 'pricingType', 'price', 'currency', 'validity', 'terms', 'items', 'status']

const pricingTypes: PricingType[] = ['fixed', 'starting-from', 'custom-quote']
const statuses: PackageStatus[] = ['draft', 'published', 'archived']

function toSlug(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

function toItemContents(value: ImportedPackage['items']): string[] {
  if (Array.isArray(value)) return value.map((entry) => String(entry).trim()).filter(Boolean)
  return String(value ?? '').split('|').map((entry) => entry.trim()).filter(Boolean)
}

/** Validates a packages payload and maps it onto the Package schema using existing services for reference checks. */
export function normalizePackagesImport(input: unknown, services: Service[]): { packages: Package[]; section: PackagesSectionConfig } {
  const value = input as PackagesImport
  if (!value || !Array.isArray(value.packages)) throw new Error('Packages import must contain a packages array')
  const seen = new Set<string>()
  const packages = value.packages.map((item, index) => {
    const row = index + 1
    if (!item.name?.trim()) throw new Error(`Package name is required at row ${row}`)
    if (!item.description?.trim()) throw new Error(`Package description is required at row ${row}`)
    const reference = item.serviceId?.trim()
    const service = services.find((entry) => entry.id === reference || entry.slug === reference)
    if (!service) throw new Error(`Package service reference is unknown at row ${row}`)
    const pricingType = pricingTypes.find((candidate) => candidate === item.pricingType) ?? 'custom-quote'
    const price = item.price === undefined || item.price === '' ? undefined : Number(item.price)
    if (pricingType !== 'custom-quote' && (price === undefined || Number.isNaN(price))) throw new Error(`Package price is required for ${pricingType} pricing at row ${row}`)
    const slug = toSlug(item.slug || item.name)
    const id = item.id?.trim() || `package-${slug}`
    if (seen.has(id)) throw new Error(`Duplicate package id: ${id}`)
    seen.add(id)
    return {
      id,
      serviceId: service.id,
      name: item.name.trim(),
      slug,
      description: item.description.trim(),
      price: Number.isNaN(price) ? undefined : price,
      currency: item.currency?.trim() || 'INR',
      pricingType,
      validity: item.validity?.trim() || undefined,
      terms: item.terms?.trim() || undefined,
      items: toItemContents(item.items).map((content, position) => ({ id: `${id}-item-${position + 1}`, content, order: position + 1 })),
      status: statuses.find((candidate) => candidate === item.status) ?? 'draft',
      updatedAt: new Date().toISOString(),
    }
  })
  const section: PackagesSectionConfig = {
    title: value.packagesSection?.title?.trim() || defaultPackagesSection.title,
    subtitle: value.packagesSection?.subtitle?.trim() || defaultPackagesSection.subtitle,
  }
  return { packages, section }
}

/** Serialises packages and section copy into the exchange payload shape. */
export function toPackagesPayload(packages: Package[], services: Service[], section: PackagesSectionConfig): Record<string, unknown> {
  return {
    packages: packages.map((item) => ({
      id: item.id,
      serviceId: services.find((service) => service.id === item.serviceId)?.slug ?? item.serviceId,
      name: item.name,
      slug: item.slug,
      description: item.description,
      pricingType: item.pricingType,
      price: item.price,
      currency: item.currency,
      validity: item.validity,
      terms: item.terms,
      items: [...item.items].sort((first, second) => first.order - second.order).map((entry) => entry.content),
      status: item.status,
    })),
    packagesSection: section,
  }
}

/** Converts CSV rows into the packages exchange payload shape for review as JSON. */
export function packagesCsvToJson(rows: Array<Record<string, string>>, section: PackagesSectionConfig): Record<string, unknown> {
  return {
    packages: rows.map((row) => ({
      id: row.id || undefined,
      serviceId: row.serviceId,
      name: row.name,
      slug: row.slug,
      description: row.description,
      pricingType: row.pricingType,
      price: row.price,
      currency: row.currency,
      validity: row.validity,
      terms: row.terms,
      items: toItemContents(row.items),
      status: row.status,
    })),
    packagesSection: section,
  }
}
