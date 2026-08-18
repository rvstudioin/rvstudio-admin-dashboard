import { describe, expect, it } from 'vitest'
import { normalizeServicesImport } from './ServiceDataExchange'

describe('ServiceDataExchange', () => {
  it('normalizes the attached minimal service JSON and section metadata', () => {
    const result = normalizeServicesImport({ services: [{ id: 'wedding', title: 'Pre-Wedding Photography', description: 'Full-day coverage.' }], servicesSection: { eyebrow: 'What We Offer', titlePrefix: 'Our ', titleEm: 'Services' } })

    expect(result.services[0]).toMatchObject({ id: 'wedding', slug: 'wedding', title: 'Pre-Wedding Photography', status: 'draft', order: 1 })
    expect(result.section.titleEm).toBe('Services')
  })

  it('rejects missing fields and duplicate IDs', () => {
    expect(() => normalizeServicesImport({ services: [{ id: 'one', title: 'Incomplete' }] })).toThrow('description')
    expect(() => normalizeServicesImport({ services: [{ id: 'one', title: 'One', description: 'A' }, { id: 'one', title: 'Duplicate', description: 'B' }] })).toThrow('Duplicate service id')
  })
})
