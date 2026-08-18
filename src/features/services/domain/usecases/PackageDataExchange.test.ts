import { describe, expect, it } from 'vitest'
import { normalizePackagesImport, packagesCsvToJson, toPackagesPayload } from './PackageDataExchange'
import { defaultPackagesSection } from '../entities/Package'
import { initialServices } from '../../../../infrastructure/mock/data/services'

const service = initialServices[0]

const payload = {
  packages: [
    { serviceId: service.slug, name: 'Classic Wedding', description: 'Single-day coverage.', pricingType: 'fixed', price: 45000, currency: 'INR', items: ['8 hours coverage', '300 edited photos'], status: 'published' },
  ],
  packagesSection: { title: 'Studio packages', subtitle: 'Pick a plan' },
}

describe('normalizePackagesImport', () => {
  it('maps packages onto the domain schema with ordered items and stable IDs', () => {
    const { packages, section } = normalizePackagesImport(payload, initialServices)
    expect(packages[0]).toMatchObject({ id: 'package-classic-wedding', serviceId: service.id, slug: 'classic-wedding', pricingType: 'fixed', price: 45000, status: 'published' })
    expect(packages[0].items.map((item) => item.order)).toEqual([1, 2])
    expect(section).toEqual({ title: 'Studio packages', subtitle: 'Pick a plan' })
  })

  it('rejects unknown service references and missing prices', () => {
    expect(() => normalizePackagesImport({ packages: [{ serviceId: 'nope', name: 'A', description: 'B' }] }, initialServices)).toThrow('service reference is unknown')
    expect(() => normalizePackagesImport({ packages: [{ serviceId: service.slug, name: 'A', description: 'B', pricingType: 'fixed' }] }, initialServices)).toThrow('price is required')
  })

  it('round-trips CSV rows through the payload shape', () => {
    const { packages } = normalizePackagesImport(payload, initialServices)
    const exported = toPackagesPayload(packages, initialServices, defaultPackagesSection)
    const rows = [{ id: packages[0].id, serviceId: service.slug, name: 'Classic Wedding', slug: 'classic-wedding', description: 'Single-day coverage.', pricingType: 'fixed', price: '45000', currency: 'INR', validity: '', terms: '', items: '8 hours coverage | 300 edited photos', status: 'published' }]
    const fromCsv = normalizePackagesImport(packagesCsvToJson(rows, defaultPackagesSection), initialServices)
    expect(fromCsv.packages[0].items.map((item) => item.content)).toEqual(['8 hours coverage', '300 edited photos'])
    expect((exported.packages as Array<{ name: string }>)[0].name).toBe('Classic Wedding')
  })
})
