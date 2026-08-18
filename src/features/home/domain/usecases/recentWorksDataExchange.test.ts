import { describe, expect, it } from 'vitest'
import { normalizeRecentWorksImport, recentWorksCompositionId } from './RecentWorksDataExchange'

const payload = {
  recentWorks: [
    { id: 'Preweddings/disha-dishant', label: 'Pre-Wedding', title: 'Disha & Dishant', style: 'photo-w' },
    { id: 'Portrait/m49tg9kkljfg28tnzcl5', label: 'Portrait', title: 'Studio Series', style: 'photo-p' },
  ],
  recentWorksSection: { eyebrow: 'Recent Works', titlePrefix: 'Selected ', titleEm: 'Stories', viewAllLabel: 'View All Work', viewAllLink: '/portfolio' },
}

describe('normalizeRecentWorksImport', () => {
  it('maps tiles and section copy into the composition schema', () => {
    const { composition, section } = normalizeRecentWorksImport(payload, 'demo')
    expect(composition.id).toBe(recentWorksCompositionId)
    expect(composition.title).toBe('Selected Stories')
    expect(composition.items).toHaveLength(2)
    expect(composition.items?.[0]).toMatchObject({ label: 'Pre-Wedding', style: 'photo-w', order: 1, source: { type: 'external', url: 'https://res.cloudinary.com/demo/image/upload/Preweddings/disha-dishant' } })
    expect(section.viewAllLink).toBe('/portfolio')
  })

  it('rejects unsupported styles', () => {
    expect(() => normalizeRecentWorksImport({ recentWorks: [{ id: 'a', label: 'b', title: 'c', style: 'photo-x' }] }, 'demo')).toThrow('style is unsupported')
  })

  it('rejects duplicate tile ids', () => {
    expect(() => normalizeRecentWorksImport({ recentWorks: [payload.recentWorks[0], payload.recentWorks[0]] }, 'demo')).toThrow('Duplicate recent works id')
  })
})
