import { describe, expect, it } from 'vitest'
import { appConfig } from './appConfig'
import { getVisibleNavigationItems } from '../../features/navigation/navigationConfig'
import { permissionsForRole } from '../../core/permissions/permissions'

describe('appConfig', () => {
  it('enables the initial product modules centrally', () => {
    expect(appConfig.features.media).toBe(true)
    expect(appConfig.features.portfolio).toBe(true)
    expect(appConfig.features.blog).toBe(true)
  })

  it('keeps navigation aligned with enabled modules', () => {
    const visibleItems = getVisibleNavigationItems({ ...appConfig, features: { ...appConfig.features, media: false } })

    expect(visibleItems.some((item) => item.path === '/media')).toBe(false)
    expect(visibleItems.some((item) => item.path === '/portfolio')).toBe(true)
  })

  it('limits viewer navigation to dashboard access', () => {
    const visibleItems = getVisibleNavigationItems(appConfig, permissionsForRole('viewer'))

    expect(visibleItems.map((item) => item.path)).toEqual(['/'])
  })
})
