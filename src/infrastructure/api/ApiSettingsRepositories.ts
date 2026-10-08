import type { AboutPage, AboutPageDraft } from '../../features/about/domain/entities/AboutPage'
import type { AboutRepository } from '../../features/about/domain/repositories/AboutRepository'
import type { ContactDetails, ContactDetailsDraft } from '../../features/contact/domain/entities/ContactDetails'
import type { ContactEnquiry, ContactEnquiryDraft, ContactEnquiryStatus } from '../../features/contact/domain/entities/ContactEnquiry'
import type { ContactRepository } from '../../features/contact/domain/repositories/ContactRepository'
import type { SeoSettings, SeoSettingsDraft } from '../../features/seo/domain/entities/SeoSettings'
import type { SeoRepository } from '../../features/seo/domain/repositories/SeoRepository'
import type { AdminApiService } from './adminApiService'

/** API-backed singleton and enquiry repositories using the documented admin routes. */
export class ApiAboutRepository implements AboutRepository {
  private readonly api: AdminApiService
  constructor(api: AdminApiService) { this.api = api }
  async get(): Promise<AboutPage> { return apiData(await this.api.getSingleton<AboutPage>('/admin/about')) }
  async save(draft: AboutPageDraft): Promise<AboutPage> { return apiData(await this.api.updateSingleton('/admin/about', draft)) }
  async publish(): Promise<AboutPage> { return apiData(await this.api.publishSingleton<AboutPage>('/admin/about')) }
}

export class ApiContactRepository implements ContactRepository {
  private readonly api: AdminApiService
  private readonly fallback: ContactRepository
  constructor(api: AdminApiService, fallback: ContactRepository) { this.api = api; this.fallback = fallback }
  async list(status?: ContactEnquiryStatus): Promise<ContactEnquiry[]> { return apiData(await this.api.listEnquiries<ContactEnquiry>(status)) }
  async create(draft: ContactEnquiryDraft): Promise<ContactEnquiry> { return this.fallback.create(draft) }
  async update(id: string, changes: Partial<ContactEnquiryDraft>): Promise<ContactEnquiry> { return apiData(await this.api.updateEnquiry<ContactEnquiry>(id, changes as { status: ContactEnquiryStatus; internalNotes?: string })) }
  async markRead(id: string): Promise<ContactEnquiry> { return apiData(await this.api.updateEnquiry<ContactEnquiry>(id, { status: 'read' })) }
  async markReplied(id: string): Promise<ContactEnquiry> { return apiData(await this.api.updateEnquiry<ContactEnquiry>(id, { status: 'replied' })) }
  async archive(id: string): Promise<ContactEnquiry> { return apiData(await this.api.updateEnquiry<ContactEnquiry>(id, { status: 'archived' })) }
  async getDetails(): Promise<ContactDetails> { return apiData(await this.api.getSingleton<ContactDetails>('/admin/contact/details')) }
  async saveDetails(details: ContactDetailsDraft): Promise<ContactDetails> { return apiData(await this.api.updateSingleton('/admin/contact/details', details)) }
}

export class ApiSeoRepository implements SeoRepository {
  private readonly api: AdminApiService
  constructor(api: AdminApiService) { this.api = api }
  async getSettings(): Promise<SeoSettings> { return apiData(await this.api.getSingleton<SeoSettings>('/admin/seo/settings')) }
  async updateSettings(changes: Partial<SeoSettingsDraft>): Promise<SeoSettings> { return apiData(await this.api.updateSingleton('/admin/seo/settings', changes)) }
}

function apiData<T>(response: { data: T | undefined }): T { if (response.data === undefined) throw new Error('The API returned no data'); return response.data }
