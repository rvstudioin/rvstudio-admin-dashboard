import type { SeoSettings, SeoSettingsDraft } from '../../features/seo/domain/entities/SeoSettings'
import type { SeoRepository } from '../../features/seo/domain/repositories/SeoRepository'
import { FirestoreContentStore } from './firestoreContentStore'

const seoSettingsId = 'site-seo'

/** Persists site SEO settings in the shared Firestore content schema. */
export class FirestoreSeoRepository implements SeoRepository {
  private readonly content: FirestoreContentStore

  constructor(content: FirestoreContentStore) {
    this.content = content
  }

  async getSettings(): Promise<SeoSettings> {
    const record = await this.content.getById<SeoSettings>('SeoSettings', seoSettingsId)
    return record ?? {
      id: seoSettingsId,
      siteTitle: 'RV Studio | Photography and Films',
      siteDescription: 'Thoughtful photography and films for celebrations, people, and brands.',
      canonicalBaseUrl: 'https://rvstudio.example',
      defaultSocialImageMediaId: 'media-wedding-hero',
      robotsPolicy: 'index-follow',
      sitemapEnabled: true,
      updatedAt: new Date().toISOString(),
    }
  }

  async updateSettings(changes: Partial<SeoSettingsDraft>): Promise<SeoSettings> {
    const current = await this.getSettings()
    const next = { ...current, ...changes, id: seoSettingsId, updatedAt: new Date().toISOString() }
    return this.content.put('SeoSettings', seoSettingsId, next, next.siteTitle, 'published')
  }
}
