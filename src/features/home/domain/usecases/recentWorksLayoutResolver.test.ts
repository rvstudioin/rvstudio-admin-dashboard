import { describe, expect, it } from 'vitest'
import { resolveRecentWorksLayout } from './RecentWorksLayoutResolver'

describe('resolveRecentWorksLayout', () => {
  it('derives the arrangement from the tile count when automatic', () => {
    expect(resolveRecentWorksLayout('auto', 2)).toEqual({ layout: 'grid-2', columns: 2 })
    expect(resolveRecentWorksLayout('auto', 3)).toEqual({ layout: 'grid-3', columns: 3 })
    expect(resolveRecentWorksLayout('auto', 5)).toEqual({ layout: 'grid-5-editorial', columns: 3 })
  })

  it('falls back to three columns beyond five tiles', () => {
    expect(resolveRecentWorksLayout(undefined, 8)).toEqual({ layout: 'grid-3', columns: 3 })
  })

  it('honours an explicit layout selection', () => {
    expect(resolveRecentWorksLayout('grid-4', 2)).toEqual({ layout: 'grid-4', columns: 4 })
  })

  it('supports the alternative five-tile arrangements', () => {
    expect(resolveRecentWorksLayout('grid-5-hero-quad', 5)).toEqual({ layout: 'grid-5-hero-quad', columns: 4 })
    expect(resolveRecentWorksLayout('grid-5-row', 5)).toEqual({ layout: 'grid-5-row', columns: 5 })
  })
})
